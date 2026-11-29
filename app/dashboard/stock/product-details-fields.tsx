export function ProductDetailsFields({ inputClass }: { inputClass: string }) {
  return (
    <>
      <label>
        Ürün tipi
        <input name="type" required maxLength={191} placeholder="Örn. Çimento" className={inputClass} />
      </label>
      <label>
        Marka
        <input name="brand" required maxLength={191} className={inputClass} />
      </label>
      <label>
        Torba ağırlığı (kg, isteğe bağlı)
        <input name="bagVolume" inputMode="decimal" maxLength={11} pattern="[0-9]{1,7}([.,][0-9]{1,3})?" className={inputClass} />
      </label>
    </>
  );
}
