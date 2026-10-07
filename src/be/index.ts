import axios from "axios";
import {GetCategoryResponse} from "./types";
import {CATEGORY_BUTTONS_MAPPING} from "../contentScript/constants";

export const getCategory = async (nif: string): Promise<CATEGORY_BUTTONS_MAPPING | undefined> => {
    try {
        const response = await axios.get<GetCategoryResponse>(`https://efatura.pedroosilva.dev/api/category/${nif}`);
        const result: GetCategoryResponse = response.data;
        return result?.id;
    } catch (error: any) {
        console.error("Error getCategory", nif, error?.message);
        return undefined;
    }
}