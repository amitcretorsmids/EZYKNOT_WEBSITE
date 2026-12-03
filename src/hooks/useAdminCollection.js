"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  queryCollection,
  createDocument,
  updateDocument,
  deleteDocument,
} from "@/lib/firebase/firestore";

/**
 * Reusable CRUD hook for Admin Panel Firestore collections.
 */
export function useAdminCollection(collectionName, { searchFields = ["title", "name"] } = {}) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const list = await queryCollection(collectionName);
      setItems(list);
    } catch (err) {
      toast.error(err.message || `Unable to load ${collectionName}.`);
    } finally {
      setLoading(false);
    }
  }, [collectionName]);

  useEffect(() => {
    let active = true;
    queryCollection(collectionName)
      .then((list) => {
        if (active) setItems(list);
      })
      .catch((err) => {
        if (active) toast.error(err.message || `Unable to load ${collectionName}.`);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [collectionName]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter && item.status !== statusFilter) return false;
      if (q) {
        const hay = searchFields
          .map((f) => String(item[f] || ""))
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, search, statusFilter, searchFields]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / pageSize));
  const paginatedItems = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredItems.slice(start, start + pageSize);
  }, [filteredItems, page]);

  const createItem = async (data, customId = null) => {
    const id = await createDocument(collectionName, data, customId);
    await refresh();
    return id;
  };

  const updateItem = async (id, data) => {
    await updateDocument(collectionName, id, data);
    await refresh();
  };

  const deleteItem = async (id) => {
    await deleteDocument(collectionName, id);
    await refresh();
  };

  return {
    items,
    filteredItems,
    paginatedItems,
    loading,
    search,
    setSearch: (v) => {
      setSearch(v);
      setPage(1);
    },
    statusFilter,
    setStatusFilter: (v) => {
      setStatusFilter(v);
      setPage(1);
    },
    page,
    setPage,
    totalPages,
    refresh,
    createItem,
    updateItem,
    deleteItem,
  };
}
