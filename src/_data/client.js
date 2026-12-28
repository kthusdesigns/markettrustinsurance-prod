// Function for HTML entity encoding for light-weight obfuscation of client information from scrapers
const obfuscate = (value) => [...value]
    .map(char => `&#${char.codePointAt(0)};`)
    .join("");

module.exports = {
    name: "Satus Health & Wellness LLC",
    email: "kenny.zwick@satushealthwellness.com",
    emailObfuscated: obfuscate("kenny.zwick@satushealthwellness.com"),
    phoneForTel: "+7208281588",
    phoneForTelObfuscated: obfuscate("+7208281588"),
    phoneFormatted: "(720) 828-1588",
    phoneFormattedObfuscated: obfuscate("(720) 828-1588"),
    address: {
        lineOne: "384 Inverness Pkwy",
        lineTwo: "Suite 125",
        city: "Englewood",
        state: "CO",
        zip: "80112",
        country: "USA",
        mapLink: "https://www.google.com/maps/place/Satus+Health+%26+Wellness+LLC/@39.56352,-104.8647372,17z/data=!3m1!5s0x876c85976dadaf93:0x8e6dfedbf42af173!4m6!3m5!1s0x876c853a195ea60b:0xca2c9fe65bb3c54f!8m2!3d39.56352!4d-104.8647372!16s%2Fg%2F11xmfs0wwt?entry=ttu&g_ep=EgoyMDI2MTExNi4wIKXMDSoASAFQAw%3D%3D",
    },
    socials: {
        google: "https://share.google/rzznUE99Ye9pOSppn",
        instagram: "https://www.instagram.com/satus_health_wellness/",
    },
    booking: {
        janeapp: "https://highcaliberchiropractic.janeapp.com/#/staff_member/2",
    },
    //! Make sure you include the file protocol (e.g. https://) and that NO TRAILING SLASH is included
    domain: "https://satushealthwellness.com",
    // Passing the isProduction variable for use in HTML templates
    isProduction: process.env.ELEVENTY_ENV === "PROD",
};