import { v4 as uuidv4 } from 'uuid';
import { ProductModel, ProductAttributes } from '../../models/Product';
import { fileService } from '../files/file.service';

type CreateProductDto = {
  title: string;
  description?: string;
  price: number;
  currency: 'EUR' | 'USD' | 'GBP';
  type: 'digital' | 'physical';
  stock?: number;
  discountCode?: string;
  discountValue?: number;
  discountType?: 'fixed' | 'percentage';
};

function throwBusiness(message: string, statusCode: number, code: string): never {
  const err: any = new Error(message);
  err.statusCode = statusCode;
  err.code = code;
  throw err;
}

export async function create(
  creatorProfileId: string,
  dto: CreateProductDto,
  files: Express.Multer.File[],
) {
  if (files.length > 10) {
    throwBusiness('Maximum 10 files allowed per product', 400, 'TOO_MANY_FILES');
  }

  const fileS3Keys: string[] = [];
  for (const file of files) {
    const key = await fileService.upload(file, `products/${creatorProfileId}`);
    fileS3Keys.push(key);
  }

  const product = await ProductModel.create({
    id: uuidv4(),
    creatorId: creatorProfileId,
    title: dto.title,
    description: dto.description,
    price: dto.price,
    currency: dto.currency,
    type: dto.type,
    fileS3Keys,
    stock: dto.stock,
    available: true,
    discountCode: dto.discountCode,
    discountValue: dto.discountValue,
    discountType: dto.discountType,
  });

  return product;
}

export async function update(
  productId: string,
  creatorProfileId: string,
  dto: Partial<CreateProductDto>,
) {
  const product = await ProductModel.findOne({ where: { id: productId, creatorId: creatorProfileId } });
  if (!product) throwBusiness('Product not found or access denied', 404, 'NOT_FOUND');

  await product.update(dto);
  return product;
}

export async function deleteProduct(productId: string, creatorProfileId: string) {
  const product = await ProductModel.findOne({ where: { id: productId, creatorId: creatorProfileId } });
  if (!product) throwBusiness('Product not found or access denied', 404, 'NOT_FOUND');

  await product.destroy(); // soft delete via paranoid
}

export async function list(creatorProfileIdOrSlug?: string) {
  const where: any = { available: true };
  if (creatorProfileIdOrSlug) {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(creatorProfileIdOrSlug);
    if (isUuid) {
      where.creatorId = creatorProfileIdOrSlug;
    } else {
      // It's a slug — resolve to profile ID
      const { CreatorProfileModel } = require('../../models/CreatorProfile');
      const profile = await CreatorProfileModel.findOne({ where: { slug: creatorProfileIdOrSlug } });
      if (!profile) return [];
      where.creatorId = profile.id;
    }
  }
  return ProductModel.findAll({
    where,
    order: [['createdAt', 'DESC']],
  });
}

export async function getById(productId: string) {
  const product = await ProductModel.findByPk(productId);
  if (!product) throwBusiness('Product not found', 404, 'NOT_FOUND');
  return product;
}

export async function decrementStock(productId: string) {
  const product = await ProductModel.findByPk(productId);
  if (!product) throwBusiness('Product not found', 404, 'NOT_FOUND');
  if (!product.available) throwBusiness('Product is no longer available', 400, 'PRODUCT_UNAVAILABLE');

  const newStock = product.stock !== undefined && product.stock !== null
    ? product.stock - 1
    : undefined;

  const updates: Partial<ProductAttributes> = {};
  if (newStock !== undefined) {
    updates.stock = newStock;
    if (newStock <= 0) {
      updates.available = false;
    }
  }

  await product.update(updates);
  return product;
}

export function applyDiscount(
  product: ProductModel,
  discountCode: string,
): number {
  if (!product.discountCode || product.discountCode !== discountCode) {
    throwBusiness('Invalid discount code', 400, 'INVALID_DISCOUNT_CODE');
  }

  const price = Number(product.price);
  const discountValue = Number(product.discountValue) || 0;

  if (product.discountType === 'percentage') {
    return Math.max(0, price - (price * discountValue) / 100);
  }
  // fixed
  return Math.max(0, price - discountValue);
}
