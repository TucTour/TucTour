import { afterEach, describe, expect, it, vi } from "vitest";
import { NO_FLIGHT_ORIGIN_CODE } from "@/data/viajometro/airports-and-routes";
import { getAllViajometroCities } from "@/data/viajometro/registry";
import {
  buildBookingAffiliateUrl,
  buildDecolarPackageUrl,
  buildFlightsAffiliateUrl,
  buildToursAffiliateUrl,
  buildWhatsAppChecklistUrl,
  formatIsoToBr,
  resolveSuggestedDateWindow,
} from "../affiliate-links";

describe("resolveSuggestedDateWindow", () => {
  it("uses the exact dates when valid and adds default nights when check-out is missing", () => {
    expect(resolveSuggestedDateWindow({ checkInIso: "2027-07-10" })).toEqual({
      checkIn: "2027-07-10",
      checkOut: "2027-07-13",
      isExact: true,
    });
  });

  it("ignores a check-out that is not after check-in", () => {
    const w = resolveSuggestedDateWindow({ checkInIso: "2027-07-10", checkOutIso: "2027-07-09" });
    expect(w.checkOut).toBe("2027-07-13");
  });

  it("crosses month and year boundaries", () => {
    expect(
      resolveSuggestedDateWindow({ checkInIso: "2027-12-30" }, 3).checkOut
    ).toBe("2028-01-02");
  });

  it("falls back to a mid-month window when there are no dates", () => {
    const w = resolveSuggestedDateWindow({ month: 3, year: 2027 });
    expect(w).toEqual({ checkIn: "2027-03-10", checkOut: "2027-03-13", isExact: false });
  });
});

describe("affiliate URLs", () => {
  it("builds a Decolar package link with tracking and clamped adults", () => {
    const url = buildDecolarPackageUrl({
      originCode: "SAO",
      destinationSlug: "joao-pessoa-pb",
      dates: { checkInIso: "2027-07-10", checkOutIso: "2027-07-15" },
      adults: 99,
    });
    expect(url).toContain("decolar.com/shop/packages/results/SAO/");
    expect(url).toContain("/2027-07-10/2027-07-15/8?");
    expect(url).toContain("utm_source=tuctour");
  });

  it("returns no flight link when the traveller goes without a flight", () => {
    expect(
      buildDecolarPackageUrl({ originCode: NO_FLIGHT_ORIGIN_CODE, destinationSlug: "joao-pessoa-pb" })
    ).toBeNull();
    expect(
      buildFlightsAffiliateUrl({ originCode: NO_FLIGHT_ORIGIN_CODE, destinationSlug: "joao-pessoa-pb" })
    ).toBeNull();
  });

  it("encodes free text in tours and Booking links", () => {
    expect(buildToursAffiliateUrl("passeio de buggy & dunas")).toContain(
      encodeURIComponent("passeio de buggy & dunas")
    );
    expect(buildBookingAffiliateUrl("João Pessoa", { checkInIso: "2027-07-10" })).toContain("booking.com");
  });

  it("builds a WhatsApp link", () => {
    expect(buildWhatsAppChecklistUrl(getAllViajometroCities()[0], {
        month: 7,
        year: 2027,
        checkInIso: "2027-07-10",
        checkOutIso: "2027-07-13",
        travelerName: "Ana",
      })).toContain(
      "wa.me/"
    );
    expect(decodeURIComponent(buildWhatsAppChecklistUrl(getAllViajometroCities()[0], { month: 7, year: 2027 }))).toContain("Viajômetro da TucTour");
  });
});

describe("formatIsoToBr", () => {
  it("turns ISO into dd/mm/aaaa", () => {
    expect(formatIsoToBr("2027-07-10")).toBe("10/07/2027");
  });
});

describe("affiliate ids", () => {
  const load = async () => {
    vi.resetModules();
    return import("../affiliate-links");
  };

  afterEach(() => vi.unstubAllEnvs());

  it("omits the id parameter when no affiliate account is configured", async () => {
    vi.stubEnv("NEXT_PUBLIC_BOOKING_AID", "");
    vi.stubEnv("NEXT_PUBLIC_TOURS_AFFILIATE_ID", "");
    vi.stubEnv("NEXT_PUBLIC_RENTCARS_AFFILIATE_ID", "");
    const m = await load();
    expect(m.buildBookingAffiliateUrl("João Pessoa")).not.toContain("aid=");
    expect(m.buildToursAffiliateUrl("buggy")).not.toContain("aid=");
    expect(m.buildCarRentalAffiliateUrl("JPA")).not.toContain("aff=");
    expect(m.buildBookingAffiliateUrl("João Pessoa")).toContain("utm_source=tuctour");
  });

  it("adds the ids once they are configured", async () => {
    vi.stubEnv("NEXT_PUBLIC_BOOKING_AID", "123456");
    vi.stubEnv("NEXT_PUBLIC_TOURS_AFFILIATE_ID", "tours-9");
    vi.stubEnv("NEXT_PUBLIC_RENTCARS_AFFILIATE_ID", "rc-7");
    const m = await load();
    expect(m.buildBookingAffiliateUrl("João Pessoa")).toContain("aid=123456");
    expect(m.buildToursAffiliateUrl("buggy")).toContain("aid=tours-9");
    expect(m.buildCarRentalAffiliateUrl("JPA")).toContain("aff=rc-7");
  });
});
