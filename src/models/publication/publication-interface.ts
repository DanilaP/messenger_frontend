interface IPublicationFile {
    url: string,
    size: string,
    type: string
}

export interface IPublication {
    id: number,
    userId: number,
    text: string,
    date: string,
    file: IPublicationFile,
    archived: boolean
}

export interface IGetPublicationsResponse {
    data: {
        message: string,
        publications: IPublication[]
    }
}

export interface ICreatePublicationsResponse {
    data: {
        message: string,
        publications: IPublication
    }
}

export interface IChangePublicationsResponse {
    data: {
        message: string,
        updatedFileUrl?: string
    }
}