"use client";

import { useState } from "react";
import { ProductDetailsFields } from "../product-details-fields";

type ProductOption = { id: number; type: string; brand: string; bagVolume: string | null };

export function ProductFields({
  products,
  inputClass,
}: {
  products: ProductOption[];
  inputClass: string;
}) {
  const [productId, setProductId] = useState(products.length === 0 ? "new" : "");

  return (
    <>
      <label>
        Ürün
        <select name="productId" value={productId} onChange={(event) => setProductId(event.target.value)} required className={inputClass}>
          <option value="" disabled>Ürün seçin</option>
          {products.map((product) => (
            <option key={product.id} value={product.id}>
              #{product.id} · {product.type} · {product.brand}
              {product.bagVolume === null ? "" : " · " + product.bagVolume.replace(".", ",") + " kg/torba"}
            </option>
          ))}
          <option value="new">Yeni ürün ekle</option>
        </select>
      </label>
      {productId === "new" && <ProductDetailsFields inputClass={inputClass} />}
    </>
  );
}
