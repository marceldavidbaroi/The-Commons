<script lang="ts">
	let open = $state(false);
	let rootEl = $state<HTMLDivElement | null>(null);

	const ITEMS = [
		{
			label: 'USCCB Readings',
			en: 'Full daily Mass Bible readings (First Reading, Psalm, Second Reading, Gospel) on bible.usccb.org.',
			bn: 'যুক্তরাষ্ট্রের ক্যাথলিক বিশপ সম্মিলনীর (USCCB) সাইটে ওই দিনের খ্রিস্টযাগের সম্পূর্ণ বাইবেল পাঠ।'
		},
		{
			label: 'Mass Propers',
			en: 'Daily Mass variable prayers: Entrance Antiphon, Collect, and Communion Antiphon.',
			bn: 'ওই দিনের খ্রিস্টযাগের বিশেষ অংশ: প্রবেশ প্রতিগীত, সূচনা প্রার্থনা ও খ্রিস্টপ্রসাদ প্রতিগীত।'
		},
		{
			label: 'Lauds',
			en: 'Morning Prayer of the Liturgy of the Hours, with psalms and the Benedictus.',
			bn: 'দিব্য প্রার্থনাক্রমের প্রভাতী প্রার্থনা—দিন শুরুর স্তুতি, সামসঙ্গীত ও Benedictus।'
		},
		{
			label: 'Vespers',
			en: 'Evening Prayer of the Liturgy of the Hours, with psalms and the Magnificat.',
			bn: 'সান্ধ্য প্রার্থনা—দিন শেষে ধন্যবাদ, সামসঙ্গীত ও মা মারিয়ার Magnificat।'
		},
		{
			label: 'Compline',
			en: 'Night Prayer before sleep, asking for forgiveness, peace, and protection.',
			bn: 'নৈশ প্রার্থনা—ঘুমানোর আগে ক্ষমা, শান্তি ও সুরক্ষা চেয়ে সংক্ষিপ্ত প্রার্থনা।'
		},
		{
			label: 'Office of Readings',
			en: 'Longer daily reflection with one Scripture reading and one patristic or saint reading.',
			bn: 'পাঠ্য প্রার্থনাক্রম—পবিত্র শাস্ত্র ও গির্জা-পিতাদের বা সাধুদের লেখা থেকে গভীর পাঠ।'
		}
	];

	function handleWindowClick(e: MouseEvent) {
		if (open && rootEl && !rootEl.contains(e.target as Node)) {
			open = false;
		}
	}

	function handleKeydown(e: KeyboardEvent) {
		if (open && e.key === 'Escape') {
			e.stopPropagation();
			open = false;
		}
	}
</script>

<svelte:window onclick={handleWindowClick} onkeydown={handleKeydown} />

<div class="help-wrap" bind:this={rootEl}>
	<button
		type="button"
		class="info-btn"
		aria-label="About Liturgy of the Hours and Propers links"
		aria-expanded={open}
		onclick={() => (open = !open)}
	>
		i
	</button>

	{#if open}
		<div class="floating-menu" role="dialog" aria-label="Guide to external liturgical links">
			<div class="menu-head">
				<span class="menu-title">External Liturgical Links</span>
				<button type="button" class="close-btn" onclick={() => (open = false)} aria-label="Close">
					&times;
				</button>
			</div>

			<p class="menu-intro">
				These open official copyrighted texts for the selected date on external Catholic sites.
			</p>
			<p class="menu-intro menu-intro-bn" lang="bn">
				মূল ইংরেজি পাঠগুলো কপিরাইটযুক্ত হওয়ায় এখানে কপি না করে সরাসরি বাইরের সাইটের লিংক দেওয়া হয়েছে।
			</p>

			<ul class="info-list">
				{#each ITEMS as item (item.label)}
					<li class="info-item">
						<span class="item-label">{item.label}</span>
						<p class="item-en">{item.en}</p>
						<p class="item-bn" lang="bn">{item.bn}</p>
					</li>
				{/each}
			</ul>
		</div>
	{/if}
</div>

<style>
	.help-wrap {
		position: relative;
		display: inline-flex;
		align-items: center;
	}

	.info-btn {
		width: 17px;
		height: 17px;
		border-radius: 9999px;
		border: 1px solid #cfc7b8;
		background-color: #fffdfa;
		color: #5f5952;
		font-family: Georgia, serif;
		font-size: 0.68rem;
		font-style: italic;
		font-weight: 700;
		line-height: 1;
		padding: 0;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
	}

	.info-btn:hover,
	.info-btn[aria-expanded='true'] {
		background-color: #ece7dc;
		color: #1f1d1a;
		border-color: #b8af9e;
	}

	.floating-menu {
		position: absolute;
		bottom: calc(100% + 8px);
		left: 0;
		width: min(340px, 84vw);
		max-height: 60vh;
		overflow-y: auto;
		background-color: #fffdfa;
		border: 1px solid #dcd5c7;
		border-radius: 8px;
		padding: 0.7rem 0.8rem;
		box-shadow: 0 8px 24px rgba(24, 22, 19, 0.14);
		z-index: 80;
		text-transform: none;
		letter-spacing: 0;
	}

	.menu-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		margin-bottom: 0.35rem;
	}

	.menu-title {
		font-size: 0.78rem;
		font-weight: 700;
		color: #1f1d1a;
	}

	.close-btn {
		border: none;
		background: transparent;
		font-size: 1rem;
		line-height: 1;
		color: #6b655e;
		cursor: pointer;
		padding: 0 0.15rem;
	}

	.close-btn:hover {
		color: #1f1d1a;
	}

	.menu-intro {
		margin: 0 0 0.15rem;
		font-size: 0.71rem;
		color: #57524b;
		line-height: 1.4;
		font-weight: 400;
	}

	.menu-intro-bn {
		margin-bottom: 0.5rem;
		color: #6b655e;
	}

	.info-list {
		margin: 0;
		padding: 0;
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: 0.45rem;
		border-top: 1px solid #ece7dc;
		padding-top: 0.45rem;
	}

	.info-item {
		display: flex;
		flex-direction: column;
		gap: 0.08rem;
	}

	.info-item + .info-item {
		padding-top: 0.4rem;
		border-top: 1px solid #f0ece3;
	}

	.item-label {
		font-size: 0.73rem;
		font-weight: 700;
		color: #1f1d1a;
	}

	.item-en,
	.item-bn {
		margin: 0;
		font-size: 0.71rem;
		font-weight: 400;
		line-height: 1.42;
		color: #4f4a43;
	}

	.item-bn {
		color: #5f5952;
	}
</style>
