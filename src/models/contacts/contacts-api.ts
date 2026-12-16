import type { IChangeContactNameResponse, ICreateContactResponse, IDeleteContactResponse, IGetContactsResponse } from "./contacts-interface";
import $api from "../../configs/axios";

export const getContacts = async (): Promise<IGetContactsResponse> => {
    const response = $api.get("/contacts");
    return response;
};

export const createContact = async (): Promise<ICreateContactResponse> => {
    const response = $api.post("/contacts");
    return response;
};

export const deleteContact = async (contactId: number): Promise<IDeleteContactResponse> => {
    const response = $api.delete(`/contacts?contactId=${ contactId }`);
    return response;
};

export const changeContactName = async (): Promise<IChangeContactNameResponse> => {
    const response = $api.patch("/contacts");
    return response;
};