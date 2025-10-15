import { useMemo } from "react";
import { hasPermission, getUserRole } from "../utils/permissions";

export const useMenuPermissions = () => {
  const userRole = getUserRole();

  const filterMenuItems = useMemo(() => {
    return (menuItems) => {
      if (!userRole) return [];

      return menuItems.filter((item) => {
        // Si c'est un header, toujours l'afficher
        if (item.isHeader) return true;

        // Si l'item a un lien direct, vérifier la permission
        if (item.link && item.link !== "/#") {
          const path = item.link.replace("/", "");
          return hasPermission(path, userRole);
        }

        // Si l'item a des sous-éléments, filtrer les sous-éléments
        if (item.subItems && item.subItems.length > 0) {
          const filteredSubItems = item.subItems.filter((subItem) => {
            if (subItem.link) {
              const path = subItem.link.replace("/", "");
              return hasPermission(path, userRole);
            }
            return true;
          });

          // Si il reste des sous-éléments après filtrage, garder l'item parent
          if (filteredSubItems.length > 0) {
            item.subItems = filteredSubItems;
            return true;
          }
          return false;
        }

        // Par défaut, afficher l'item
        return true;
      });
    };
  }, [userRole]);

  return { filterMenuItems, userRole };
};
