// Function for HTML entity encoding for light-weight obfuscation of client information from scrapers
const obfuscate = (value) => [...value]
    .map(char => `&#${char.codePointAt(0)};`)
    .join("");

module.exports = {
    name: "Market Trust Insurance Group",
    email: "admin@markettrustinsurance.com",
    emailObfuscated: obfuscate("admin@markettrustinsurance.com"),
    phoneForTel: "+17209002505",
    phoneForTelObfuscated: obfuscate("+17209002505"),
    phoneFormatted: "720-900-2505",
    phoneFormattedObfuscated: obfuscate("720-900-2505"),
    faxObfuscated: "720-900-2802",
    quoteFormEmbed: "<iframe data-src='https://quoteforms.app/market-trust-insurance-group/forms/a30af30c-fb57-41d5-a77e-9091f16aa3f2/respond' name='Website Intake Form' id='client-iframe' title='Market Trust Insurance Quote Form' allow='fullscreen' loading='lazy'></iframe>",
    quoteFormUrl: "https://quoteforms.app/market-trust-insurance-group/forms/a30af30c-fb57-41d5-a77e-9091f16aa3f2/respond",
    address: {
        lineOne: "",
        lineTwo: "",
        city: "",
        state: "CO",
        zip: "",
        country: "USA",
        mapLink: "https://www.google.com/maps/place/Market+Trust+Insurance+Group/@38.9979465,-105.550863,7z/data=!3m1!4b1!4m6!3m5!1s0x6d053007ad2adbaf:0x76548942c1c253f4!8m2!3d38.9979464!4d-105.550863!16s%2Fg%2F11z10y8712?entry=ttu&g_ep=EgoyMDI2MTIxNi4wIKXMDSoASAFQAw%3D%3D",
    },
    socials: {
        google: "https://share.google/ldfU8VYSWCtwfokZA",
    },
    //! Make sure you include the file protocol (e.g. https://) and that NO TRAILING SLASH is included
    domain: "https://markettrustinsurance.com",
    // Passing the isProduction variable for use in HTML templates
    isProduction: process.env.ELEVENTY_ENV === "PROD",
};