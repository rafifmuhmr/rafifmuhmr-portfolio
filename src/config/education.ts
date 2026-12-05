const educationLogos: Record<string, string> = {
  "stikom-pgri-banyuwangi": "/images/education/logo-stikom-pgri-banyuwangi.png",
  "sma-negeri-1-rogojampi": "/images/education/logo-sman1-rogojampi.png",
  "mts-negeri-rogojampi": "/images/education/logo-mtsn10-banyuwangi.png",
};

export function educationLogo(id: string) {
  const key = id.replace(/^education-/, "");
  return Object.hasOwn(educationLogos, key) ? educationLogos[key] : undefined;
}

export function localEducation(t: (key: string) => string, skills: (key: string) => string[]) {
  return [
    {
      id: "stikom-pgri-banyuwangi",
      school: "STIKOM PGRI Banyuwangi",
      website: "https://stikombanyuwangi.ac.id/",
      logo: educationLogo("stikom-pgri-banyuwangi"),
      period: { start: "08.2021", end: "09.2025" },
      level: t("higherEducation"),
      degree: t("stikomDegree"),
      fieldOfStudy: t("stikomField"),
      description: t("stikomDescription"),
      skills: skills("stikomSkills"),
    },
    {
      id: "sma-negeri-1-rogojampi",
      school: "SMA Negeri 1 Rogojampi",
      website: "https://sman1rogojampi.sch.id/",
      logo: educationLogo("sma-negeri-1-rogojampi"),
      period: { start: "08.2015", end: "06.2018" },
      level: t("seniorSecondary"),
      fieldOfStudy: t("seniorSecondaryField"),
      description: t("seniorSecondaryDescription"),
      skills: skills("seniorSecondarySkills"),
    },
    {
      id: "mts-negeri-rogojampi",
      school: "MTsN 10 Banyuwangi",
      website: "https://www.mtsn10banyuwangi.sch.id/",
      logo: educationLogo("mts-negeri-rogojampi"),
      period: { start: "08.2011", end: "06.2015" },
      level: t("juniorSecondary"),
      description: t("juniorSecondaryDescription"),
      skills: skills("juniorSecondarySkills"),
    },
  ];
}
