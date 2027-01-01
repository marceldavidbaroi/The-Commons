<script lang="ts">
	import { browser } from '$app/environment';
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';

	onMount(() => {
		if (!browser) return;
		const params = new URLSearchParams(window.location.search);
		const mod = params.get('module');
		const tab = params.get('tab');
		const cat = params.get('cat');

		let target = '/faith/liturgical-year';
		if (mod === 'prayer' || (tab === 'library' && cat === 'prayers')) {
			target = '/faith/daily-prayer';
		} else if (mod === 'saints' || (tab === 'library' && cat === 'apostles')) {
			target = '/faith/saints';
		} else if (mod === 'study' || tab === 'library') {
			target = '/faith/bible-history';
		}

		params.delete('module');
		const qs = params.toString();
		void goto(qs ? `${target}?${qs}` : target, { replaceState: true });
	});
</script>
