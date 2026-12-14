import { useEffect, useState } from 'react';
import { hospitalGalleryItems, type GalleryItem } from '../data/hospitalGallery';
import { supabaseService } from '../services/supabaseService';

const categories = new Set(['chambers', 'pathology', 'daycare', 'reception', 'campus']);

export function useHospitalGallery() {
  const [items, setItems] = useState(hospitalGalleryItems);

  useEffect(() => {
    let alive = true;
    void supabaseService.getActiveGalleryItems().then(rows => {
      if (!alive || !rows) return;
      const uploads = rows.flatMap(row => {
        if (!row.storagePath || !row.imageSrc || !categories.has(row.category)) return [];
        return [{ ...row, category: row.category as GalleryItem['category'] }];
      });
      setItems([...hospitalGalleryItems, ...uploads]);
    });
    return () => { alive = false; };
  }, []);

  return items;
}
