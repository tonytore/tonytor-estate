export const toSafeUser = (user) => {
    const { password, ...safeUser } = user;
    return safeUser;
};
