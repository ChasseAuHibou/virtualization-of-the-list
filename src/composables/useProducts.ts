import { ref, computed, readonly } from "vue";

interface Product {
	id: number;
	title: string;
	description: string;
	category: string;
	price: number;
	discountPercentage: number;
	rating: number;
	stock: number;
	tags: string[];
	brand: string;
	sku: string;
	weight: number;
	dimensions: { width: number; height: number; depth: number };
	warrantyInformation: string;
	shippingInformation: string;
	availabilityStatus: string;
	reviews: {
		rating: number;
		comment: string;
		date: string;
		reviewerName: string;
		reviewerEmail: string;
	}[];
	returnPolicy: string;
	minimumOrderQuantity: number;
	meta: {
		createdAt: string;
		updatedAt: string;
		barcode: string;
		qrCode: string;
	};
	images: string[];
	thumbnail: string;
}

interface DisplayProduct {
	id: number;
	title: string;
	shortDescription: string;
	thumbnail: string;
	brand: string;
	category: string;
	price: number;
	priceFormatted: string;
	discountPercentage: number;
	discountedPrice: number;
	rating: number;
	tags: string[];
	availabilityStatus: string;
}

const products = ref<Product[]>([]);
const loading = ref<boolean>(false);
const error = ref<string | null>(null);
const searchQuery = ref<string>("");

const fetchProducts = async (): Promise<void> => {
	loading.value = true;
	error.value = null;
	try {
		const response = await fetch("https://dummyjson.com/products?limit=100");
		if (!response.ok) throw new Error("Failed to fetch products");
		const data = (await response.json()) as { products: Product[] };
		if (!data?.products || !Array.isArray(data.products))
			throw new Error("Invalid response");
		const result: Product[] = new Array(10000).fill(null).map((_, index) => {
			const base = data.products[index % data.products.length];
			return { ...base, id: index + 1 };
		});

		products.value = result;
	} catch (err) {
		error.value = err instanceof Error ? err.message : "Unknown error";
	} finally {
		loading.value = false;
	}
};

const filteredProducts = computed<Product[]>(() => {
	const q = searchQuery.value.trim().toLowerCase();
	if (!q) return products.value;
	return products.value.filter(
		(product: Product) =>
			(product.title && product.title.toLowerCase().includes(q)) ||
			(product.description && product.description.toLowerCase().includes(q)) ||
			(product.brand && product.brand.toLowerCase().includes(q)) ||
			(product.category && product.category.toLowerCase().includes(q))
	);
});

const displayProducts = computed<DisplayProduct[]>(() => {
	const nf = new Intl.NumberFormat("en-US", {
		style: "currency",
		currency: "USD",
	});
	return filteredProducts.value.map((p: Product) => {
		const thumbnail =
			p.thumbnail || (p.images && p.images.length ? p.images[0] : "");
		const shortDescription =
			p.description && p.description.length > 80
				? p.description.slice(0, 77) + "..."
				: p.description || "";
		const discountedPrice = +(
			p.price *
			(1 - (p.discountPercentage || 0) / 100)
		).toFixed(2);
		const priceFormatted = nf.format(p.price);
		return {
			id: p.id,
			title: p.title,
			shortDescription,
			thumbnail,
			brand: p.brand,
			category: p.category,
			price: p.price,
			priceFormatted,
			discountPercentage: p.discountPercentage,
			discountedPrice,
			rating: p.rating,
			tags: p.tags,
			availabilityStatus: p.availabilityStatus,
		};
	});
});

export const useProducts = () => {
	return {
		products: readonly(products),
		filteredProducts,
		displayProducts,
		loading: readonly(loading),
		error: readonly(error),
		searchQuery,
		fetchProducts,
	};
};
