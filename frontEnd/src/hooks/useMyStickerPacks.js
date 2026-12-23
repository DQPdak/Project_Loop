import { useCallback, useEffect, useState } from "react";
import { getStickerOwned } from "../services/shop/getStickerOwned";
import { getStickerByPackId } from "../services/shop/getStickerByPackId";

export function useMyStickerPacks() {
    const [ownedPacks, setOwnedPacks] = useState([]);
    const [activeTab, setActiveTab] = useState("emoji"); // "emoji" hoặc packId
    const [stickersCache, setStickersCache] = useState({}); // { [packId]: [...] }
    const [loadingPacks, setLoadingPacks] = useState(false);
    const [loadingStickers, setLoadingStickers] = useState(false);

    // Lấy danh sách các bộ sticker user đã mua
    useEffect(() => {
        let isMounted = true;
        const fetchOwned = async () => {
            setLoadingPacks(true);
            const res = await getStickerOwned();
            if (isMounted && res?.success) {
                const packs = (res.mypacks || [])
                    .map((item) => item.packStickerId)
                    .filter((pack) => pack && pack._id && pack.isActive !== false);
                setOwnedPacks(packs);
            }
            if (isMounted) setLoadingPacks(false);
        };

        fetchOwned();
        return () => {
            isMounted = false;
        };
    }, []);

    // Chuyển tab: nếu là tab bộ sticker chưa có trong cache thì gọi API lấy tấm bên trong
    const selectTab = useCallback(
        async (tabId) => {
            setActiveTab(tabId);
            if (tabId === "emoji" || stickersCache[tabId]) return;

            setLoadingStickers(true);
            const res = await getStickerByPackId(tabId);
            if (res?.success) {
                setStickersCache((prev) => ({
                    ...prev,
                    [tabId]: res.stickers || [],
                }));
            }
            setLoadingStickers(false);
        },
        [stickersCache]
    );

    const activeStickers = activeTab === "emoji" ? [] : stickersCache[activeTab] || [];

    return {
        ownedPacks,
        activeTab,
        activeStickers,
        loadingPacks,
        loadingStickers,
        selectTab,
    };
}