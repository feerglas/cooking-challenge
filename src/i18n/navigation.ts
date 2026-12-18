import { createNavigation } from "next-intl/navigation";
import { routing } from "@/i18n/routing";

const navigation = createNavigation(routing);

export const Link = navigation.Link;
export const redirect = navigation.redirect;
export const getPathname = navigation.getPathname;
export const useRouter = navigation.useRouter;
export const usePathname = navigation.usePathname;
