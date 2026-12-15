export interface IContact {
    id: number,
    contactName: string,
    userInfo: {
        id: number,
        username: string,
        avatar: string
    }
}

export interface IGetContactsResponse {
    data: {
        message: string,
        contacts: IContact[]
    }
}

export interface ICreateContactResponse {
    data: {
        message: string,
        contact: IContact
    }
}

export interface IDeleteContactResponse {
    data: {
        message: string
    }
}

export interface IChangeContactNameResponse {
    data: {
        message: string,
        updatedContactName: string
    }
}