import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react-native";
import DonationForm from "../../components/DonationForm";

// Mock the hooks
jest.mock("../../lib/api", () => ({
  getApi: jest.fn(() => ({
    post: jest.fn(() => Promise.resolve({ data: { clientSecret: "test" } })),
  })),
}));

jest.mock("../../hooks/useI18n", () => ({
  useI18n: () => ({
    t: (key: string) => key,
  }),
}));

describe("DonationForm", () => {
  it("should render donation form", () => {
    render(
      <DonationForm
        creatorId="test-id"
        currency="EUR"
        onSuccess={jest.fn()}
      />
    );

    expect(screen.getByText("donation.donate")).toBeTruthy();
  });

  it("should validate amount input", async () => {
    const { getByPlaceholderText, getByText } = render(
      <DonationForm
        creatorId="test-id"
        currency="EUR"
        onSuccess={jest.fn()}
      />
    );

    const amountInput = getByPlaceholderText("donation.amount");
    fireEvent.changeText(amountInput, "0");

    const submitButton = getByText("donation.donate");
    fireEvent.press(submitButton);

    await waitFor(() => {
      expect(screen.getByText("common.error")).toBeTruthy();
    });
  });

  it("should accept valid donation amount", async () => {
    const onSuccess = jest.fn();
    const { getByPlaceholderText, getByText } = render(
      <DonationForm
        creatorId="test-id"
        currency="EUR"
        onSuccess={onSuccess}
      />
    );

    const amountInput = getByPlaceholderText("donation.amount");
    fireEvent.changeText(amountInput, "50");

    const submitButton = getByText("donation.donate");
    fireEvent.press(submitButton);

    await waitFor(() => {
      expect(onSuccess).toHaveBeenCalled();
    });
  });
});
