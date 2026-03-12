import { getAllPosts } from "@/lib/blog";
import BlogCard from "@/components/BlogCard";
import { BreadcrumbSchema } from "@/components/SchemaMarkup";
import { siteConfig } from "@/lib/site-config";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: `Roofing & Painting Blog | ${siteConfig.name}`,
  description: `Expert roofing and painting tips for North Florida homeowners. Weather-informed advice on roof repair, metal roofing, insurance claims, and exterior painting from ${siteConfig.name}.`,
};

export default async function BlogIndex() {
  const posts = await getAllPosts();

  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: "Home", url: siteConfig.url },
          { name: "Blog", url: siteConfig.blogUrl },
        ]}
      />

      {/* Hero section */}
      <section className="bg-brand-dark text-white">
        <div className="max-w-7xl mx-auto px-4 py-16 lg:py-20">
          <div className="max-w-3xl">
            <h1 className="text-3xl lg:text-4xl font-bold mb-4">
              North Florida Roofing &amp; Painting Blog
            </h1>
            <p className="text-lg text-gray-300 mb-6">
              Expert advice on roofing, painting, and home protection — powered by
              real local weather data for{" "}
              {siteConfig.address.city},{" "}
              {siteConfig.address.state} and the {siteConfig.address.region} Region.
            </p>
            <div className="flex flex-wrap gap-2">
              <a
                href={siteConfig.pages.roofing}
                className="text-sm bg-white/10 hover:bg-brand-primary px-3 py-1.5 rounded-full transition-colors"
              >
                Roofing Services
              </a>
              <a
                href={siteConfig.pages.painting}
                className="text-sm bg-white/10 hover:bg-brand-green px-3 py-1.5 rounded-full transition-colors"
              >
                Painting Services
              </a>
              {Object.entries(siteConfig.services)
                .filter(([key]) => !["roofing", "painting"].includes(key))
                .slice(0, 6)
                .map(([, service]) => (
                  <a
                    key={service.url}
                    href={service.url}
                    className="text-sm bg-white/10 hover:bg-brand-primary px-3 py-1.5 rounded-full transition-colors"
                  >
                    {service.label}
                  </a>
                ))}
            </div>
          </div>
        </div>
      </section>

      {/* Blog posts grid */}
      <section className="max-w-7xl mx-auto px-4 py-12">
        {posts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {posts.map((post) => (
              <BlogCard key={post.slug} post={post} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <svg
              className="w-16 h-16 mx-auto text-gray-300 mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z"
              />
            </svg>
            <h2 className="text-2xl font-bold text-brand-dark mb-2">
              Blog Coming Soon
            </h2>
            <p className="text-brand-dark-secondary max-w-md mx-auto">
              We&apos;re preparing expert roofing and painting content for North Florida
              homeowners. Check back soon for weather-informed tips and guides.
            </p>
            <a
              href={siteConfig.pages.contact}
              className="inline-block mt-6 btn-primary"
            >
              Contact Us Today
            </a>
          </div>
        )}
      </section>

      {/* CTA section */}
      <section className="bg-brand-primary-light">
        <div className="max-w-7xl mx-auto px-4 py-12 text-center">
          <h2 className="text-2xl font-bold text-brand-dark mb-3">
            Need Roofing or Painting Help?
          </h2>
          <p className="text-brand-dark-secondary mb-6 max-w-2xl mx-auto">
            From emergency roof repairs to full exterior painting,{" "}
            {siteConfig.name} is your trusted contractor in{" "}
            {siteConfig.address.region}, {siteConfig.address.state}. GAF Master Elite Certified. Woman-owned since 2013.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href={siteConfig.pages.contact} className="btn-primary">
              Get a Free Estimate
            </a>
            <a
              href={`tel:${siteConfig.phoneFormatted.replace(/\D/g, "")}`}
              className="btn-secondary"
            >
              Call {siteConfig.phone}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
