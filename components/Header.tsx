"use client";

import { useState } from "react";
import Link from "next/link";
import { siteConfig } from "@/lib/site-config";

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [roofingOpen, setRoofingOpen] = useState(false);
  const [paintingOpen, setPaintingOpen] = useState(false);

  const roofingServices = [
    { label: "Residential Roofing", url: siteConfig.services.residentialRoofing.url },
    { label: "Commercial Roofing", url: siteConfig.services.commercialRoofing.url },
    { label: "Roof Repair", url: siteConfig.services.roofRepair.url },
    { label: "Metal Roofing", url: siteConfig.services.metalRoofing.url },
    { label: "Shingle Roofing", url: siteConfig.services.shingleRoofing.url },
    { label: "Insurance Claims", url: siteConfig.services.insuranceClaims.url },
  ];

  const paintingServices = [
    { label: "Interior Painting", url: siteConfig.services.interiorPainting.url },
    { label: "Exterior Painting", url: siteConfig.services.exteriorPainting.url },
    { label: "Commercial Painting", url: siteConfig.services.commercialPainting.url },
    { label: "Cabinet Painting", url: siteConfig.services.cabinetPainting.url },
  ];

  return (
    <>
      {/* Top bar — phone + hours */}
      <div className="bg-brand-dark text-white text-sm">
        <div className="max-w-7xl mx-auto px-4 py-2 flex justify-between items-center">
          <span className="hidden sm:inline">{siteConfig.hours}</span>
          <a
            href={`tel:${siteConfig.phoneFormatted.replace(/\D/g, "")}`}
            className="font-semibold hover:text-brand-primary transition-colors"
          >
            {siteConfig.phone}
          </a>
        </div>
      </div>

      {/* Main navigation */}
      <header className="bg-white shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-between items-center h-20">
            {/* Logo */}
            <Link
              href={siteConfig.url}
              className="flex items-center shrink-0"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://shorebreakservices.com/wp-content/uploads/2025/09/shorebreak-logo-full-color.svg"
                alt="Shorebreak Roofing"
                className="h-14 w-auto"
              />
            </Link>

            {/* Desktop nav */}
            <nav className="hidden lg:flex items-center space-x-1">
              <NavLink href={siteConfig.pages.home} label="Home" />

              {/* Roofing dropdown */}
              <div
                className="relative"
                onMouseEnter={() => setRoofingOpen(true)}
                onMouseLeave={() => setRoofingOpen(false)}
              >
                <a
                  href={siteConfig.pages.roofing}
                  className="px-3 py-2 text-brand-dark-secondary hover:text-brand-primary font-medium transition-colors inline-flex items-center"
                >
                  Roofing
                  <svg
                    className="ml-1 w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </a>

                {roofingOpen && (
                  <div className="absolute top-full left-0 w-56 bg-white shadow-lg rounded-b-lg border-t-2 border-brand-primary py-2 z-50">
                    {roofingServices.map((service) => (
                      <a
                        key={service.url}
                        href={service.url}
                        className="block px-4 py-2 text-sm text-brand-dark-secondary hover:bg-brand-primary-light hover:text-brand-primary transition-colors"
                      >
                        {service.label}
                      </a>
                    ))}
                  </div>
                )}
              </div>

              {/* Painting dropdown */}
              <div
                className="relative"
                onMouseEnter={() => setPaintingOpen(true)}
                onMouseLeave={() => setPaintingOpen(false)}
              >
                <a
                  href={siteConfig.pages.painting}
                  className="px-3 py-2 text-brand-dark-secondary hover:text-brand-primary font-medium transition-colors inline-flex items-center"
                >
                  Painting
                  <svg
                    className="ml-1 w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </a>

                {paintingOpen && (
                  <div className="absolute top-full left-0 w-56 bg-white shadow-lg rounded-b-lg border-t-2 border-brand-green py-2 z-50">
                    {paintingServices.map((service) => (
                      <a
                        key={service.url}
                        href={service.url}
                        className="block px-4 py-2 text-sm text-brand-dark-secondary hover:bg-brand-primary-light hover:text-brand-primary transition-colors"
                      >
                        {service.label}
                      </a>
                    ))}
                  </div>
                )}
              </div>

              <NavLink href="/" label="Blog" isActive />
              <NavLink href={siteConfig.pages.contact} label="Contact" />

              <a
                href={siteConfig.pages.contact}
                className="ml-4 btn-primary text-sm"
              >
                Get a Free Estimate
              </a>
            </nav>

            {/* Mobile menu toggle */}
            <button
              className="lg:hidden p-2 text-brand-dark"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-gray-100 bg-white">
            <div className="px-4 py-4 space-y-2">
              <MobileLink href={siteConfig.pages.home} label="Home" />

              {/* Roofing section */}
              <MobileLink href={siteConfig.pages.roofing} label="Roofing" />
              {roofingServices.map((service) => (
                <a
                  key={service.url}
                  href={service.url}
                  className="block pl-6 py-2 text-sm text-brand-dark-secondary hover:text-brand-primary"
                >
                  {service.label}
                </a>
              ))}

              {/* Painting section */}
              <MobileLink href={siteConfig.pages.painting} label="Painting" />
              {paintingServices.map((service) => (
                <a
                  key={service.url}
                  href={service.url}
                  className="block pl-6 py-2 text-sm text-brand-dark-secondary hover:text-brand-primary"
                >
                  {service.label}
                </a>
              ))}

              <MobileLink href="/" label="Blog" isActive />
              <MobileLink href={siteConfig.pages.contact} label="Contact" />
              <a href={siteConfig.pages.contact} className="block mt-4 btn-primary text-center text-sm">
                Get a Free Estimate
              </a>
            </div>
          </div>
        )}
      </header>
    </>
  );
}

function NavLink({
  href,
  label,
  isActive = false,
}: {
  href: string;
  label: string;
  isActive?: boolean;
}) {
  const isExternal = href.startsWith("http");
  const className = `px-3 py-2 font-medium transition-colors ${
    isActive
      ? "text-brand-primary"
      : "text-brand-dark-secondary hover:text-brand-primary"
  }`;

  if (isExternal) {
    return (
      <a href={href} className={className}>
        {label}
      </a>
    );
  }

  return (
    <Link href={href} className={className}>
      {label}
    </Link>
  );
}

function MobileLink({
  href,
  label,
  isActive = false,
}: {
  href: string;
  label: string;
  isActive?: boolean;
}) {
  const className = `block py-2 font-medium ${
    isActive ? "text-brand-primary" : "text-brand-dark-secondary"
  }`;
  const isExternal = href.startsWith("http");

  if (isExternal) {
    return (
      <a href={href} className={className}>
        {label}
      </a>
    );
  }

  return (
    <Link href={href} className={className}>
      {label}
    </Link>
  );
}
