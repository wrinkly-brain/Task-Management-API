export default interface IUser {
    email: string,
    password: string,
    role: 'BASIC' | 'ADMIN'
};