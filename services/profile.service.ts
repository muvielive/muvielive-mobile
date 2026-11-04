import { ENDPOINTS } from "../src/app/api/endpoints"
import { fetchImage } from "../src/app/lib/utils"

export const ProfileService = {
   
    fetchUserImage: (imageName: string, token?: string | null) => {
        return fetchImage(ENDPOINTS.ACCOUNT.USER_IMAGE(imageName), token);
    }
}