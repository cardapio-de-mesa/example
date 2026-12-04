export interface CatalogProduct {
  name: string;
  description: string;
  priceCents: number;
  image?: string;
}

export interface CatalogCategory {
  id: string;
  name: string;
  navLabel: string;
  products: CatalogProduct[];
}

export function productAnchor(name: string) {
  return name.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export function validateCatalog(categories: CatalogCategory[]) {
  const ids = new Set<string>(['inicio', 'categorias', 'cardapio', 'pizzas']);

  for (const category of categories) {
    const { id, name, navLabel, products } = category;
    if (!/^[a-z][a-z0-9-]*$/.test(id) || ids.has(id) || !name.trim() || !navLabel.trim()) {
      throw new Error(`Categoria inválida ou duplicada: ${id}`);
    }
    ids.add(id);

    for (const product of products) {
      if (!product.name.trim() || !product.description.trim()
        || !Number.isSafeInteger(product.priceCents) || product.priceCents < 0) {
        throw new Error(`Nome, descrição ou preço inválido em ${id}: ${product.name}`);
      }
    }
  }

  return categories.filter(({ products }) => products.length > 0);
}
