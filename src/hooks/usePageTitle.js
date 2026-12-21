import { useEffect } from "react";

export default function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? title + " | Dashboard" : "Dashboard | d'Aamour";
  }, [title]);
}
