<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, watch } from "vue";
import { useProducts } from "../composables/useProducts";

const ITEM_HEIGHT = 120;
const BUFFER = 5;

const { displayProducts, loading, searchQuery, fetchProducts } = useProducts();

const scroller = ref<HTMLElement | null>(null);
const viewportHeight = ref<number>(600);
const scrollTop = ref<number>(0);

const localSearch = ref<string>("");

watch(localSearch, (val) => {
	searchQuery.value = val;
});

watch(searchQuery, () => {
	startIndex.value = 0;
	scrollTop.value = 0;
	if (scroller.value) {
		scroller.value.scrollTop = 0;
	}
});

const totalCount = computed(() => displayProducts.value.length);
const totalHeight = computed(() => totalCount.value * ITEM_HEIGHT);

const visibleCount = computed(() => {
	return Math.min(
		totalCount.value,
		Math.ceil(viewportHeight.value / ITEM_HEIGHT) + BUFFER * 2
	);
});

const startIndex = ref<number>(0);
const endIndex = computed(() => {
	return Math.min(
		totalCount.value - 1,
		startIndex.value + visibleCount.value - 1
	);
});

const spacerTop = computed(() => Math.max(0, startIndex.value * ITEM_HEIGHT));
const spacerBottom = computed(() => {
	const rendered = Math.max(0, endIndex.value - startIndex.value + 1);
	return Math.max(
		0,
		totalHeight.value - spacerTop.value - rendered * ITEM_HEIGHT
	);
});

const visibleItems = computed(() => {
	return displayProducts.value.slice(startIndex.value, endIndex.value + 1);
});

function updateViewport() {
	if (scroller.value) {
		viewportHeight.value = scroller.value.clientHeight;
	}
}

function onScroll() {
	if (!scroller.value) return;
	scrollTop.value = scroller.value.scrollTop;
	const newStart = Math.floor(scrollTop.value / ITEM_HEIGHT) - BUFFER;
	startIndex.value = Math.max(0, newStart);
}

onMounted(() => {
	fetchProducts();
	updateViewport();
	window.addEventListener("resize", updateViewport);
});

onBeforeUnmount(() => {
	window.removeEventListener("resize", updateViewport);
});
</script>

<template>
	<div class="product-list-root">
		<label class="search-label" for="search">Search</label>
		<div class="search-row" aria-hidden="false">
			<input
				id="search"
				v-model="localSearch"
				class="search-input"
				placeholder="Product search" />
		</div>

		<div
			ref="scroller"
			class="scroller"
			@scroll="onScroll"
			role="list"
			aria-label="Products list">
			<div :style="{ height: spacerTop + 'px' }"></div>

			<div
				v-for="item in visibleItems"
				:key="item.id"
				class="item"
				role="listitem">
				<div class="card">
					<img :src="item.thumbnail" alt="" class="thumb" />
					<div class="card-body">
						<h3 class="title">{{ item.title }}</h3>
						<p class="desc">{{ item.shortDescription }}</p>
						<div class="meta">
							<span class="price">{{ item.priceFormatted }}</span>
							<span class="badge" v-if="item.category">{{
								item.category
							}}</span>
							<span class="discount" v-if="item.discountPercentage">
								Discount {{ item.discountPercentage }}%
							</span>
							<span class="rating">★ {{ item.rating }}</span>
							<span class="brand">{{ item.brand }}</span>
						</div>
					</div>
				</div>
			</div>

			<div :style="{ height: spacerBottom + 'px' }"></div>
		</div>

		<div v-if="loading" class="loading">Loading...</div>
		<div v-if="!loading && displayProducts.length === 0" class="empty">
			No result
		</div>
	</div>
</template>

<style scoped>
.search-row {
	display: flex;
	justify-content: center;
	padding: 0 12px;
	box-sizing: border-box;
}

.search-label {
	display: inline-block;
	margin: 8px 12px 6px 0;
	color: var(--accent);
	font-size: 14px;
	font-weight: 700;
	letter-spacing: 0.6px;
	text-transform: uppercase;
	padding: 6px 12px;
	border-radius: 999px;
	background: rgba(15, 118, 110, 0.06);
	box-shadow: 0 6px 18px rgba(3, 15, 25, 0.04);
	transition: transform 0.12s ease, box-shadow 0.12s ease, color 0.12s ease;
}
.search-label:hover {
	transform: translateY(-2px);
	box-shadow: 0 10px 30px rgba(3, 15, 25, 0.06);
}
.search-input {
	width: 100%;
	max-width: var(--list-max-width);
	margin: 0 auto 12px;
	box-sizing: border-box;
	padding: 14px 16px;
	border-radius: 999px;
	border: 1px solid rgba(15, 23, 32, 0.08);
	background: #fff;
}
.search-input:focus {
	box-shadow: 0 8px 30px rgba(3, 15, 25, 0.08);
	transform: translateY(-1px);
	border-color: var(--accent);
}

.scroller {
	height: 560px;
	width: 100%;
	max-width: var(--list-max-width);
	margin: 12px auto 0;
	overflow-y: auto;
	padding: 18px;
	background: var(--container-bg);
	border-radius: 14px;
	box-shadow: var(--card-shadow);
	border: 1px solid rgba(15, 23, 32, 0.03);
}

.scroller::-webkit-scrollbar {
	width: 10px;
}
.scroller::-webkit-scrollbar-track {
	background: transparent;
	margin: 6px 0;
}
.scroller::-webkit-scrollbar-thumb {
	background: rgba(3, 15, 25, 0.16);
	border-radius: 999px;
}

.item {
	height: 120px;
	padding: 10px;
	box-sizing: border-box;
}

.card {
	display: grid;
	grid-template-columns: 100px 1fr;
	gap: 16px;
	align-items: center;
	background: #fbfbfb;
	border-radius: 10px;
	padding: 12px;
	height: 100%;
	transition: transform 0.14s ease, box-shadow 0.14s ease;
	border: 1px solid rgba(15, 23, 32, 0.03);
}
.card:hover {
	transform: translateY(-6px);
	box-shadow: 0 12px 30px rgba(3, 15, 25, 0.09);
}

.thumb {
	width: 96px;
	height: 96px;
	object-fit: cover;
	border-radius: 8px;
	background: linear-gradient(180deg, #f6f7f9, #fff);
	box-shadow: 0 6px 18px rgba(3, 15, 25, 0.04);
}

.card-body {
	flex: 1;
}
.title {
	font-size: 14px;
	font-weight: 600;
	margin: 0 0 6px;
	text-align: left;
}
.desc {
	font-size: 12px;
	margin: 0;
	color: var(--muted);
	line-height: 1.3;
	max-width: 68%;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}

.meta {
	margin-top: 8px;
	display: flex;
	gap: 8px;
	align-items: center;
	font-size: 13px;
	color: var(--muted);
}
.price {
	font-weight: 700;
	color: var(--accent);
	margin-right: 8px;
}
.badge {
	display: inline-block;
	padding: 4px 8px;
	border-radius: 999px;
	background: rgba(15, 118, 110, 0.08);
	color: var(--accent);
	font-size: 12px;
}
.discount {
	color: #b91c1c;
	font-weight: 600;
}
.rating {
	display: flex;
	gap: 6px;
	align-items: center;
	color: #444;
	font-weight: 600;
}

.loading,
.empty {
	text-align: center;
	margin-top: 12px;
	color: #666;
}
</style>
