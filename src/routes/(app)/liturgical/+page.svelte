<script lang="ts">
	import { browser } from '$app/environment';
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';

	onMount(() => {
		if (!browser) return;
		const params = new URLSearchParams(window.location.search);
		const tab = params.get('tab');
		const cat = params.get('cat');

		if (!params.has('module')) {
			if (tab === 'library') {
				if (cat === 'prayers') params.set('module', 'prayer');
				else if (cat === 'apostles') params.set('module', 'saints');
				else params.set('module', 'study');
			} else {
				params.set('module', 'liturgical');
			}
		}

		void goto(`/faith?${params.toString()}`, { replaceState: true });
	});
</script>
