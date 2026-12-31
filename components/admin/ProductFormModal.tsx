"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import type { Product } from "@/lib/types";
import { calcDiscountPercent } from "@/lib/types";
import { BRANDS, BEDSHEET_SIZE, PRODUCT_CATEGORIES } from "@/lib/constants";
import { formatCurrency } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Trash2 } from "lucide-react";

interface ProductFormModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (data: {
    productCode: string;
    name: string;
    brand: string;
    volume: string;
    description: string;
    displayPrice: number;
    discountPrice: number;
    purchasePrice: number;
    imagePath: string;
    imagePaths: string[];
    thumbnailIndex: number;
    isSold: boolean;
    category: "fabric" | "bedsheet";
  }, imageFiles: File[]) => Promise<void>;
  onUpdate?: (
    id: string,
    data: Partial<{
      productCode: string;
      name: string;
      brand: string;
      volume: string;
      description: string;
      displayPrice: number;
      discountPrice: number;
      purchasePrice: number;
      imagePath: string;
      imagePaths: string[];
      thumbnailIndex: number;
      isSold: boolean;
      category: "fabric" | "bedsheet";
    }>,
    imageFiles?: File[]
  ) => Promise<void>;
  product?: Product | null;
}

export function ProductFormModal({
  open,
  onClose,
  onSave,
  onUpdate,
  product,
}: ProductFormModalProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [previewUrls, setPreviewUrls] = useState<string[]>(product?.imageUrls ?? []);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  // Saved photos still kept; previews show these until new files replace them.
  const [savedPaths, setSavedPaths] = useState<string[]>(product?.imagePaths ?? []);
  const [thumbnailIndex, setThumbnailIndex] = useState<number>(product?.thumbnailIndex ?? 0);
  const [isSold, setIsSold] = useState(product?.isSold ?? false);

  const [form, setForm] = useState({
    productCode: product?.productCode ?? "",
    name: product?.name ?? "",
    brand: product?.brand ?? BRANDS[0],
    volume: product?.volume ?? "",
    description: product?.description ?? "",
    displayPrice: product?.displayPrice ?? 0,
    discountPrice: product?.discountPrice ?? 0,
    purchasePrice: product?.purchasePrice ?? 0,
    category: product?.category ?? "fabric",
  });

  const discount = calcDiscountPercent(form.displayPrice, form.discountPrice);
  const profit = form.discountPrice - form.purchasePrice;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files ?? []);
    if (selected.length === 0) return;
    setImageFiles(selected);
    setPreviewUrls(selected.map((file) => URL.createObjectURL(file)));
    setThumbnailIndex(0);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!form.productCode.trim()) {
      setError("Product ID is required");
      return;
    }
    if (!form.brand.trim()) {
      setError("Brand is required");
      return;
    }
    if (form.discountPrice > form.displayPrice) {
      setError("Discount price cannot exceed display price");
      return;
    }

    setLoading(true);
    try {
      const data = {
        ...form,
        brand: form.brand.trim(),
        name:
          form.name ||
          (form.category === "bedsheet"
            ? `${form.brand.trim()} King Size Bedsheet - ${form.productCode}`
            : `${form.brand.trim()} - ${form.productCode}`),
        volume: form.category === "bedsheet" ? BEDSHEET_SIZE : form.volume,
        imagePath: product?.imagePath ?? "",
        imagePaths: savedPaths,
        thumbnailIndex,
        isSold,
      };

      if (product && onUpdate) {
        await onUpdate(product.id, data, imageFiles.length ? imageFiles : undefined);
      } else {
        await onSave(data, imageFiles);
      }
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save product");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{product ? "Edit Product" : "Add Product"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label>Product Photos</Label>
            <div className="mt-2 flex flex-wrap items-start gap-3">
              {previewUrls.map((preview, index) => (
                <div key={`${preview}-${index}`} className="relative">
                  <button
                    type="button"
                    className={`relative h-24 w-20 overflow-hidden rounded-lg border-2 ${
                      thumbnailIndex === index ? "border-rose-500" : "border-stone-200"
                    } bg-stone-100`}
                    onClick={() => setThumbnailIndex(index)}
                    title="Set as thumbnail"
                    aria-pressed={thumbnailIndex === index}
                  >
                    <Image src={preview} alt={`Preview ${index + 1}`} fill className="object-cover" />
                  </button>
                  {thumbnailIndex === index && (
                    <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-semibold text-rose-500">
                      Thumbnail
                    </span>
                  )}
                  {previewUrls.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Remove photo ${index + 1}`}
                      className="absolute -right-2 -top-2 h-6 w-6 rounded-full bg-white text-stone-600 shadow"
                      onClick={() => {
                        const newPreviews = previewUrls.filter((_, i) => i !== index);
                        setPreviewUrls(newPreviews);
                        if (imageFiles.length > 0) {
                          setImageFiles(imageFiles.filter((_, i) => i !== index));
                        } else {
                          setSavedPaths(savedPaths.filter((_, i) => i !== index));
                        }
                        if (thumbnailIndex >= newPreviews.length) {
                          setThumbnailIndex(Math.max(0, newPreviews.length - 1));
                        } else if (index < thumbnailIndex) {
                          setThumbnailIndex((prev) => prev - 1);
                        }
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              ))}
              <Button type="button" variant="outline" onClick={() => fileRef.current?.click()}>
                {previewUrls.length ? "Replace Photos" : "Upload Photos"}
              </Button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={handleFileChange}
              />
            </div>
            <p className="mt-2 text-xs text-stone-500">
              Optional. Upload multiple photos and click one to set thumbnail.
            </p>
          </div>

          <label className="flex items-start gap-3 rounded-lg border border-stone-200 bg-stone-50 p-3">
            <input
              type="checkbox"
              checked={isSold}
              onChange={(e) => setIsSold(e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-stone-300 text-rose-500 focus:ring-rose-400"
            />
            <span>
              <span className="block text-sm font-medium text-stone-900">
                Sold offline
              </span>
              <span className="mt-0.5 block text-xs text-stone-500">
                Mark items sold in-store without photos. They appear as sold out and count toward revenue.
              </span>
            </span>
          </label>

          <div>
            <Label htmlFor="product-code">Product ID *</Label>
            <Input
              id="product-code"
              required
              value={form.productCode}
              onChange={(e) => setForm({ ...form, productCode: e.target.value })}
              placeholder="e.g. WF-001"
              className="mt-1"
            />
          </div>

          <div>
            <Label>Type *</Label>
            <Select
              value={form.category}
              onValueChange={(v) => {
                if (v !== "fabric" && v !== "bedsheet") return;
                const nextBrand =
                  v === "bedsheet" && !product
                    ? ""
                    : v === "fabric" && !(BRANDS as readonly string[]).includes(form.brand)
                      ? "Others"
                      : form.brand;
                setForm({
                  ...form,
                  category: v,
                  brand: nextBrand,
                  volume: v === "bedsheet" ? BEDSHEET_SIZE : form.volume === BEDSHEET_SIZE ? "" : form.volume,
                });
              }}
            >
              <SelectTrigger className="mt-1" aria-label="Type">
                <SelectValue>
                  {PRODUCT_CATEGORIES.find((c) => c.value === form.category)?.label}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {PRODUCT_CATEGORIES.map((c) => (
                  <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Brand *</Label>
              {form.category === "bedsheet" ? (
                <Input
                  required
                  value={form.brand}
                  onChange={(e) => setForm({ ...form, brand: e.target.value })}
                  placeholder="Type the bedsheet brand"
                  className="mt-1"
                />
              ) : (
                <Select value={form.brand} onValueChange={(v) => v && setForm({ ...form, brand: v })}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {BRANDS.map((b) => (
                      <SelectItem key={b} value={b}>{b}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
            <div>
              <Label>{form.category === "bedsheet" ? "Size" : "Volume"}</Label>
              {form.category === "bedsheet" ? (
                <Input value={BEDSHEET_SIZE} readOnly className="mt-1 bg-stone-50" />
              ) : (
                <Input
                  value={form.volume}
                  onChange={(e) => setForm({ ...form, volume: e.target.value })}
                  placeholder="3-Piece Unstitched"
                  className="mt-1"
                />
              )}
            </div>
          </div>

          <div>
            <Label htmlFor="product-name">Name</Label>
            <Input
              id="product-name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Auto-generated if empty"
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="product-description">Description</Label>
            <Textarea
              id="product-description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={8}
              placeholder={"Fabric details, care notes, styling tips...\n\nPress Enter for new lines — formatting is preserved on the product page."}
              className="mt-1 min-h-[160px] resize-y font-mono text-sm leading-relaxed"
            />
            <p className="mt-1.5 text-xs text-stone-500">
              Line breaks and spaces are saved exactly as you type them.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <Label htmlFor="product-display-price">Display Price</Label>
              <Input
                id="product-display-price"
                type="number"
                required
                min={0}
                value={form.displayPrice || ""}
                onChange={(e) => setForm({ ...form, displayPrice: Number(e.target.value) })}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="product-discount-price">Discount Price</Label>
              <Input
                id="product-discount-price"
                type="number"
                required
                min={0}
                value={form.discountPrice || ""}
                onChange={(e) => setForm({ ...form, discountPrice: Number(e.target.value) })}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="product-cost-price">Cost Price</Label>
              <Input
                id="product-cost-price"
                type="number"
                required
                min={0}
                value={form.purchasePrice || ""}
                onChange={(e) => setForm({ ...form, purchasePrice: Number(e.target.value) })}
                className="mt-1"
              />
            </div>
          </div>

          {form.displayPrice > 0 && (
            <div className="rounded-lg bg-stone-50 p-3 text-sm">
              <p>Discount: <strong>{discount}%</strong></p>
              <p>Profit per sale: <strong className="text-green-600">{formatCurrency(profit)}</strong></p>
            </div>
          )}

          {error && (
            <p role="alert" className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={loading} className="bg-rose-500 hover:bg-rose-600 text-white">
              {loading ? "Saving…" : product ? "Update" : "Add Product"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
