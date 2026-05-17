export const serializeUser = (user, cvFilePath, photoFilePath) => {
  return {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    phone: user.phone,
    roles: user.roles,
    status: user.status,
    statusUpdateNotes: user.statusUpdateNotes,
    institution: user.institution,
    occupation: user.occupation,
    country: user.country,
    cvFilePath: cvFilePath,
    photoFilePath: photoFilePath,
    linkedinUrl: user.linkedinUrl,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
};

export const serializeJob = (job) => {
  return {
    id: job.id,
    linkedinJobId: job.linkedinJobId,
    title: job.title,
    company: job.company,
    location: job.location,
    url: job.url,
    description: job.description,
    status: job.status,
    registeredSponsor: job.registeredSponsor === 1 || job.registeredSponsor === true,
    notes: job.notes,
    savedBy: job.savedBy,
    postedAt: job.postedAt,
    createdAt: job.createdAt,
    updatedAt: job.updatedAt,
  };
};

export const serializeFile = (file) => {
  return {
    id: file.id,
    name: file.name,
    size: file.size,
    mimeType: file.mimeType,
    storageKey: file.storageKey,
    createdAt: file.createdAt,
  }
};
