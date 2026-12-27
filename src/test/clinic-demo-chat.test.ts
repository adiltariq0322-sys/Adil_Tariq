import { describe, expect, it } from "vitest";
import { detectDemoLang, incompletePhone } from "@/components/portfolio/ClinicDemoChat";

describe("clinic demo language guard", () => {
  it("keeps Roman Urdu in Roman Urdu", () => {
    expect(detectDemoLang("kal Botox ki appointment chahiye")).toBe("roman-urdu");
    expect(detectDemoLang("cleaning kitni hai, price batao")).toBe("roman-urdu");
    expect(detectDemoLang("mera daant dard kar raha hai")).toBe("roman-urdu");
  });
  it("detects Urdu script, Spanish and English", () => {
    expect(detectDemoLang("کل اپائنٹمنٹ چاہیے")).toBe("urdu");
    expect(detectDemoLang("hola, quiero una cita")).toBe("spanish");
    expect(detectDemoLang("How much is a cleaning?")).toBe("english");
  });
});

describe("clinic demo phone guard", () => {
  it("rejects incomplete numbers", () => {
    expect(incompletePhone("my number is 0300 12345")).toBe(true);
    expect(incompletePhone("Sara, 555-1234")).toBe(true);
    expect(incompletePhone("mera number 0321 98765 hai")).toBe(true);
  });
  it("accepts complete numbers and ignores prices/times", () => {
    expect(incompletePhone("+92 370 6710778")).toBe(false);
    expect(incompletePhone("5551234567")).toBe(false);
    expect(incompletePhone("cleaning $89 tomorrow at 5pm")).toBe(false);
    expect(incompletePhone("How much is whitening?")).toBe(false);
  });
});

import { slotIssue } from "@/components/portfolio/ClinicDemoChat";
describe("clinic demo slot guard", () => {
  it("rejects Sunday and outside-hours bookings", () => {
    expect(slotIssue("book me Sunday at 11am")).toBe("sunday");
    expect(slotIssue("Sunday ko appointment chahiye")).toBe("sunday");
    expect(slotIssue("appointment tomorrow at 8pm")).toBe("outside");
    expect(slotIssue("kal raat 9 bajay appointment chahiye")).toBe("outside");
    expect(slotIssue("book cleaning at 7:30am")).toBe("outside");
  });
  it("allows in-hours bookings and plain questions", () => {
    expect(slotIssue("book cleaning tomorrow at 5pm")).toBeNull();
    expect(slotIssue("kal 5 bajay appointment chahiye")).toBeNull();
    expect(slotIssue("Are you open on Sunday?")).toBeNull();
    expect(slotIssue("How much is a cleaning?")).toBeNull();
  });
});

import { extractBooking, missingBookingFields, isBareYes, looksConfirmed, emptyBooking } from "@/components/portfolio/ClinicDemoChat";
describe("booking state machine", () => {
  it("bare yes is ambiguous, not a confirmation", () => {
    expect(isBareYes("yes")).toBe(true);
    expect(isBareYes("haan")).toBe(true);
    expect(isBareYes("yes book cleaning tomorrow")).toBe(false);
  });
  it("typo days still count", () => {
    expect(extractBooking("cleaning tomorow", emptyBooking()).day).toBe("tomorrow");
    expect(extractBooking("mondya ko appointment", emptyBooking()).day).toBe("Monday");
    expect(extractBooking("kal safai chahiye", emptyBooking())).toMatchObject({ day: "tomorrow", service: "cleaning" });
  });
  it("confirm requires service day time name phone", () => {
    const partial = extractBooking("book cleaning tomorrow 5pm", emptyBooking());
    expect(missingBookingFields(partial)).toEqual(["name", "phone"]);
    const full = extractBooking("my name is Sara, phone +1 555 123 4567", partial);
    expect(missingBookingFields(full)).toEqual([]);
    expect(looksConfirmed("Your booking is confirmed")).toBe(true);
  });
  it("second booking resets phone instead of reusing it", () => {
    const done = { service: "cleaning", day: "tomorrow", time: "5pm", name: "Sara", phone: "15551234567", confirmed: true };
    const second = extractBooking("book whitening on Monday", done);
    expect(second.phone).toBeUndefined();
    expect(second.name).toBeUndefined();
    expect(missingBookingFields(second)).toContain("phone");
  });
});
