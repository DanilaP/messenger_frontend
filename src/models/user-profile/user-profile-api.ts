import type { IChangeUserAvatarResponse, IGetUserProfileInfoResponse } from "./user-profile-interface";
import $api from "../../configs/axios";

export const getUserProfileInfo = async (): Promise<IGetUserProfileInfoResponse> => {
	const response = $api.get("/profile");
	return response;
};

export const changeUserAvatar = async (formData: FormData): Promise<IChangeUserAvatarResponse> => {
	const response = $api.post("/profile/change-avatar", formData);
	return response;
};

export const changeUserProfileInfo = async (fieldName: string, fieldValue: string | number) => {
	const response = $api.patch("/profile", { [fieldName]: fieldValue });
	return response;
};

export const getUserProfileInfoById = async (id: number): Promise<IGetUserProfileInfoResponse> => {
	const response = $api.get(`/profile?id=${ id }`);
	return response;
};