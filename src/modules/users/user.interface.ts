export interface IUser {
    id: string,
    name: string,
    email: string,
    password: string,
    age?: string,
    role?: string,
    is_active: boolean,
    created_at: string,
    updated_at: string
}