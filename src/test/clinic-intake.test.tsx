import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { ClinicIntakeForm } from "@/components/portfolio/ClinicIntake";

describe("ClinicIntakeForm", () => {
  beforeEach(() => { vi.restoreAllMocks(); });

  it("asks one question at a time, contact last, and submits", async () => {
    const fetchMock = vi.fn(async () => ({ ok: true, json: async () => ({ success: true }) }));
    vi.stubGlobal("fetch", fetchMock);
    render(<ClinicIntakeForm embedded />);
    expect(screen.getByText("What does your clinic need most?")).toBeTruthy();
    expect(screen.queryByLabelText(/WhatsApp number/)).toBeNull();
    fireEvent.click(screen.getByText("Missed calls answered"));
    await waitFor(() => expect(screen.getByText("How many calls does your front desk miss in a week?")).toBeTruthy());
    fireEvent.click(screen.getByText("15–30 a week"));
    await waitFor(() => expect(screen.getByText(/15–30 a week missed calls — how many locations/)).toBeTruthy());
    fireEvent.click(screen.getByText(/2–3 locations — cover every front desk/));
    await waitFor(() => expect(screen.getByText("Where should we reply?")).toBeTruthy());
    expect(screen.getByText(/Step 4 of 4/)).toBeTruthy();
    fireEvent.change(screen.getByLabelText(/WhatsApp number/), { target: { value: "+1 555 000 1234" } });
    fireEvent.click(screen.getByText(/Send — instant confirmation/));
    await waitFor(() => expect(screen.getByText(/Got it/)).toBeTruthy());
    const body = JSON.parse(((fetchMock.mock.calls as any)[0][1]).body);
    expect(body).toMatchObject({ kind: "clinic-intake", need: "Missed calls answered", detail: "15–30 a week", size: "2–3 locations", contactType: "whatsapp" });
  });

  it("rejects an invalid email before sending", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    render(<ClinicIntakeForm embedded />);
    fireEvent.click(screen.getByText("Not sure — advise me"));
    await waitFor(() => expect(screen.getByText("What is your biggest headache right now?")).toBeTruthy());
    fireEvent.click(screen.getByText("Calls go unanswered"));
    await waitFor(() => expect(screen.getByText(/How many locations are we solving this for/)).toBeTruthy());
    fireEvent.click(screen.getByText("1 location"));
    await waitFor(() => screen.getByText("Where should we reply?"));
    fireEvent.click(screen.getByText("Email"));
    fireEvent.change(screen.getByLabelText(/Email address/), { target: { value: "not-an-email" } });
    fireEvent.click(screen.getByText(/Send — instant confirmation/));
    await new Promise((r) => setTimeout(r, 50));
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
