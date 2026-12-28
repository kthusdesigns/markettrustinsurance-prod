/* ─────────────────────────────────────────────────────────────────────────────
   ELEVENTY CONFIGURATION
   This file configures how Eleventy builds your static site
   Documentation: https://www.11ty.dev/docs/config/
   ───────────────────────────────────────────────────────────────────────────── */

// 📦 Plugin Imports
const pluginImages = require("@codestitchofficial/eleventy-plugin-sharp-images");
const pluginMinifier = require("@codestitchofficial/eleventy-plugin-minify");
const pluginSitemap = require("@quasibit/eleventy-plugin-sitemap");
const eleventyNavigationPlugin = require('@11ty/eleventy-navigation');
const Image = require('@11ty/eleventy-img');
const fs = require('fs');
const path = require('path');

// ⚙️ Configuration Files
const configSitemap = require("./src/config/plugins/sitemap");
const configImages = require("./src/config/plugins/images");

// 🔧 Processing Functions
const sass = require("./src/config/processors/sass");
const javascript = require("./src/config/processors/javascript");
const cloudflareForms = require("./src/config/processors/cloudflareForms");

// 🛠️ Utilities
const filterPostDate = require("./src/config/filters/postDate");
const filterIsoDate = require("./src/config/filters/isoDate");
const isProduction = process.env.ELEVENTY_ENV === "PROD";

// Allows the use of {% image... %} to create responsive, optimised images
// CHANGE DEFAULT MEDIA QUERIES AND WIDTHS
async function imageShortcode(
    src,
    alt,
    className,
    loading,
    sizes = '(max-width: 600px) 400px, 1680px',
    fetchPriority
) {
    if (alt === undefined) {
        throw new Error(`Missing \`alt\` on responsiveimage from: ${src}`);
    }

    let metadata = await Image(`${src}`, {
        widths: [400, 480, 720, 850, 1080, 1280, 1440, 1680, 1920],
        formats: ['webp', 'jpeg'],
        urlPath: '/assets/images/',
        outputDir: './public/assets/images',
        filenameFormat: function (id, src, width, format, options) {
            const extension = path.extname(src);
            const name = path.basename(src, extension);
            return `${name}-${width}w.${format}`;
        },
    });

    let lowsrc = metadata.jpeg[0];
    let highsrc = metadata.jpeg[metadata.jpeg.length - 1];

    const fetchPriorityAttr = fetchPriority
        ? ` fetchpriority="${fetchPriority}"`
        : '';

    return `<picture class="${className}">
        ${Object.values(metadata)
            .map((imageFormat) => {
                return `  <source type="${imageFormat[0].sourceType}" srcset="${imageFormat
                    .map((entry) => entry.srcset)
                    .join(', ')}" sizes="${sizes}">`;
            })
            .join('\n')}
            <img
                src="${lowsrc.url}"
                width="${highsrc.width}"
                height="${highsrc.height}"
                alt="${alt}"
                loading="${loading}"
                decoding="async"${fetchPriorityAttr}>
        </picture>`;
}

/**
 * Insight Plain Text
 * Extracts article copy directly from Markdown without rendering the post.
 */
function insightPlainText(inputPath) {
    if (!inputPath) return '';

    const raw = fs.readFileSync(inputPath, 'utf8');

    return raw
        .replace(/^\uFEFF?---\s*\r?\n[\s\S]*?\r?\n---\s*(?:\r?\n|$)/, '')
        .replace(/```[\s\S]*?```/g, ' ')
        .replace(/~~~[\s\S]*?~~~/g, ' ')
        .replace(/!\[[^\]]*\]\([^)]+\)/g, ' ')
        .replace(/^\s{0,3}#{1,6}\s+.*$/gm, ' ')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .replace(/<[^>]+>/g, ' ')
        .replace(/[\*_~`]/g, '')
        .replace(/&amp;/g, '&')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/\s+/g, ' ')
        .trim();
}

module.exports = function (eleventyConfig) {
    eleventyConfig.addTransform("cloudflareForms", cloudflareForms);

    // ═════════════════════════════════════════════════════════════════════════
    // INSIGHTS
    // ═════════════════════════════════════════════════════════════════════════

    /**
     * Insight Posts Collection
     * Sorts posts by publication date, newest first.
     */
    eleventyConfig.addCollection("insightPosts", function (collectionApi) {
        return collectionApi.getFilteredByGlob("./src/content/insights/*.md")
            .sort((a, b) => {
                const dateA = new Date(a.data.date || a.date);
                const dateB = new Date(b.data.date || b.date);
                return dateB - dateA;
            });
    });

    /**
     * Recent Insight Posts Filter
     * Returns recent posts excluding the current article.
     */
    eleventyConfig.addFilter("recentInsightPosts", function (posts = [], currentUrl = "", limit = 3) {
        return posts.filter(post => post.url !== currentUrl).slice(0, limit);
    });

    /**
     * Insurance Category Insights Filter
     * Returns the three newest posts matching any specified category.
     * Supports multiple categories without automatically including others.
     */
    eleventyConfig.addFilter("insuranceInsights", function (posts = [], categories = []) {
        const normalize = value => String(value)
            .trim()
            .toLowerCase()
            .replace(/\s+/g, "-");

        const allowedCategories = categories.map(normalize);

        return [...posts]
            .reverse()
            .filter(post => {
                const postCategories = (post.data.categories || []).map(normalize);

                return postCategories.some(category =>
                    allowedCategories.includes(category)
                );
            })
            .slice(0, 3);
    });

    /**
     * Insight Date Filter
     * Displays publication dates in Mountain Time.
     */
    eleventyConfig.addFilter("insightDate", function (date) {
        const { DateTime } = require("luxon");

        return DateTime.fromJSDate(new Date(date), {
            zone: "America/Denver"
        }).toFormat("MMMM d, yyyy");
    });

    /**
     * Insight Permalink Date Filter
     * Preserves the existing WordPress-style publication date in URLs.
     */
    eleventyConfig.addFilter("insightUrlDate", function (date) {
        const { DateTime } = require("luxon");

        const published = DateTime.fromJSDate(new Date(date), {
            zone: "America/Denver"
        });

        if (!published.isValid) {
            throw new Error(`Invalid Insight publication date: ${date}`);
        }

        return published.toFormat("yyyy/MM/dd");
    });

    /**
     * Insight Description Filter
     * Generates an SEO description from the first paragraph of a Markdown post.
     */
    eleventyConfig.addFilter("insightDescription", function (inputPath) {
        const raw = fs.readFileSync(inputPath, "utf8");

        const body = raw.replace(
            /^\uFEFF?---\s*\r?\n[\s\S]*?\r?\n---\s*(?:\r?\n|$)/,
            ""
        ).trim();

        for (const block of body.split(/\r?\n\s*\r?\n/)) {
            const paragraph = block.trim();

            if (!paragraph || /^(#{1,6}\s|!\[|```|~~~|>|[-*+]\s|\d+\.\s|<h[1-6]\b|<figure\b)/i.test(paragraph)) {
                continue;
            }

            const text = paragraph
                .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
                .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
                .replace(/<[^>]+>/g, " ")
                .replace(/[*_~`]/g, "")
                .replace(/&amp;/g, "&")
                .replace(/&quot;/g, '"')
                .replace(/&#39;/g, "'")
                .replace(/\s+/g, " ")
                .trim();

            if (text) {
                return text.length > 160
                    ? text.slice(0, 157).replace(/\s+\S*$/, "") + "..."
                    : text;
            }
        }

        return "";
    });

    /**
     * Insight Excerpt Filter
     * Generates excerpts directly from Markdown without accessing templateContent.
     * Defaults to 175 characters.
     */
    eleventyConfig.addFilter("insightExcerpt", function (inputPath, maxLength = 175) {
        const text = insightPlainText(inputPath);

        if (text.length <= maxLength) {
            return text;
        }

        return text.slice(0, maxLength)
            .trimEnd()
            .replace(/\s+\S*$/, '') + '...';
    });

    // ═════════════════════════════════════════════════════════════════════════
    // NAVIGATION
    // ═════════════════════════════════════════════════════════════════════════

    // Adds the navigation plugin for easy navs
    eleventyConfig.addPlugin(eleventyNavigationPlugin);

    // Allows the {% image %} shortcode to be used for optimised images
    eleventyConfig.addNunjucksAsyncShortcode('image', imageShortcode);

    // ═════════════════════════════════════════════════════════════════════════
    // LANGUAGES
    // Using Eleventy's build events to process non-template languages
    // ═════════════════════════════════════════════════════════════════════════

    /**
     * JavaScript & CSS Processing
     * These processors handle bundling, transpiling, and minification.
     */
    eleventyConfig.on("eleventy.after", javascript);
    eleventyConfig.on("eleventy.after", sass);

    // ═════════════════════════════════════════════════════════════════════════
    // PLUGINS
    // Extend Eleventy with additional functionality
    // ═════════════════════════════════════════════════════════════════════════

    /**
     * 🖼️ Image Optimization
     * Resize and optimize images for better performance using {% getUrl %}
     * Documentation: https://github.com/CodeStitchOfficial/eleventy-plugin-sharp-images
     */
    eleventyConfig.addPlugin(pluginImages, {
        ...configImages,
        cache: false
    });

    /**
     * 🗺️ Sitemap Generation
     * Creates sitemap.xml automatically using domain from _data/client.json
     * Documentation: https://github.com/quasibit/eleventy-plugin-sitemap
     */
    eleventyConfig.addPlugin(pluginSitemap, configSitemap);

    /**
     * 📦 Production Minification
     * Minifies HTML, CSS, JSON, XML, XSL, and webmanifest files
     * Only runs during production builds (npm run build)
     */
    if (isProduction) {
        eleventyConfig.addPlugin(pluginMinifier);
    }

    // ═════════════════════════════════════════════════════════════════════════
    // PASSTHROUGH COPIES
    // Copy files directly to output without processing
    // ═════════════════════════════════════════════════════════════════════════

    /**
     * Decap CMS — Legacy Web Images metadata
     * Prevent old image-management JSON from becoming public output.
     */
    eleventyConfig.ignores.add("src/content/web-images/**");

    // Static assets
    eleventyConfig.addPassthroughCopy("./src/assets");

    // CMS admin files
    eleventyConfig.addPassthroughCopy("./src/admin");

    // Redirect rules
    eleventyConfig.addPassthroughCopy("./src/_redirects");

    // ═════════════════════════════════════════════════════════════════════════
    // FILTERS
    // Transform data in templates at build time
    // ═════════════════════════════════════════════════════════════════════════

    /**
     * 📅 Human-Readable Date Formatting Filter
     * Usage: {{ "2023-12-02" | postDate }}
     */
    eleventyConfig.addFilter("postDate", filterPostDate);

    /**
     * 📅 ISO Date Formatting Filter
     * Usage: {{ "2023-12-02" | isoDate }}
     */
    eleventyConfig.addFilter("isoDate", filterIsoDate);

    /**
     * Reviews Date Sorting Filter
     * Returns reviews sorted newest first without modifying the collection.
     */
    eleventyConfig.addFilter("reviewsNewestFirst", function (reviews = []) {
        const timestamp = (review) => {
            const date = new Date(review.data.reviewDate || 0).getTime();

            return Number.isFinite(date) ? date : 0;
        };

        return [...reviews].sort((a, b) => timestamp(b) - timestamp(a));
    });

    /**
     * Review Date Filter
     * Displays review dates as abbreviated month and year in UTC.
     */
    eleventyConfig.addFilter("reviewDate", function (date) {
        if (!date) return "";

        const { DateTime } = require("luxon");

        const reviewed = DateTime.fromJSDate(new Date(date), {
            zone: "UTC"
        });

        return reviewed.isValid ? reviewed.toFormat("MMM yyyy") : "";
    });

    /**
     * 📅 Month Name Filter
     * Usage: {{ page.date | monthName }}
     * Returns lowercase month name
     */
    eleventyConfig.addFilter("monthName", function (date) {
        const monthNames = [
            "january", "february", "march", "april", "may", "june",
            "july", "august", "september", "october", "november", "december"
        ];

        const d = new Date(date);
        return monthNames[d.getMonth()];
    });

    /**
     * 📅 Is Future Date Filter
     * Checks if a date is in the future (not expired)
     * Returns true/false
     */
    eleventyConfig.addFilter("isFutureDate", function (date) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const compareDate = new Date(date);
        return compareDate >= today;
    });

    // ═════════════════════════════════════════════════════════════════════════
    // SHORTCODES
    // Generate dynamic content with JavaScript
    // ═════════════════════════════════════════════════════════════════════════

    /**
     * 📆 Current Year Shortcode
     * Outputs the current year
     * Usage: {% year %}
     */
    eleventyConfig.addShortcode("year", () => `${new Date().getFullYear()}`);

    // ═════════════════════════════════════════════════════════════════════════
    // BUILD CONFIGURATION
    // Define input/output directories and template engine
    // ═════════════════════════════════════════════════════════════════════════

    return {
        dir: {
            input: "src",        // Source files directory
            output: "public",    // Build output directory
            includes: "_includes", // Partial templates directory
            data: "_data",       // Global data files directory
        },
        htmlTemplateEngine: "njk", // Nunjucks for HTML templates
    };
};