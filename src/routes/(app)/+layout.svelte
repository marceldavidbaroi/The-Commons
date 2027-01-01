<script lang="ts">
	import { page } from "$app/state";
	import { onMount } from "svelte";
	import { getSupabaseClient } from "$lib/supabase";
	import CommonsLogo from "$lib/components/brand/CommonsLogo.svelte";
	import ThemeSelector from "$lib/components/ThemeSelector.svelte";
	import GlobalMusicPlayer from "$lib/components/music/GlobalMusicPlayer.svelte";

	let { children } = $props();

	const supabase = getSupabaseClient();
	let isLoggingOut = $state(false);
	let isMenuOpen = $state(false);
	let isMobileNavOpen = $state(false);
	let isMiniPinned = $state(false);
	let userEmail = $state<string | null>(null);
	let userInitial = $state<string>("C");

	function togglePin() {
		isMiniPinned = !isMiniPinned;
		if (typeof window !== "undefined") {
			try {
				localStorage.setItem(
					"commons_sidebar_pinned",
					isMiniPinned ? "true" : "false",
				);
			} catch (_) {}
		}
	}

	interface NavChildItem {
		path: string;
		label: string;
	}

	interface NavItem {
		path: string;
		label: string;
		icon: string;
		children?: NavChildItem[];
	}

	const navItems: NavItem[] = [
		{
			path: "/home",
			label: "Home",
			icon: "home",
		},
		{
			path: "/wiki",
			label: "Wiki",
			icon: "notes",
		},
		{
			path: "/quick-note",
			label: "Quick Note",
			icon: "notes",
		},
		{
			path: "/tasks",
			label: "Tasks",
			icon: "tasks",
		},
		{
			path: "/goals",
			label: "Goals",
			icon: "tasks",
		},
		{
			path: "/flashcards",
			label: "Flashcards",
			icon: "flashcards",
		},
		{
			path: "/faith",
			label: "Faith",
			icon: "liturgical",
			children: [
				{
					path: "/faith/liturgical-year",
					label: "Liturgical Year",
				},
				{
					path: "/faith/daily-prayer",
					label: "Daily Prayer",
				},
				{
					path: "/faith/saints",
					label: "Saints",
				},
				{
					path: "/faith/bible-history",
					label: "Bible & History",
				},
				{
					path: "/faith/catechism",
					label: "Catechism",
				},
			],
		},
		{
			path: "/music",
			label: "Music",
			icon: "music",
		},
		{
			path: "/movies",
			label: "Movies",
			icon: "movies",
		},
		{
			path: "/erd",
			label: "ERD",
			icon: "erd",
		},
		{
			path: "/assets",
			label: "Assets",
			icon: "assets",
		},
		{
			path: "/pantry",
			label: "Pantry",
			icon: "pantry",
		},
		{
			path: "/medicine",
			label: "Medicine",
			icon: "medicine",
		},
		{
			path: "/settings",
			label: "Settings",
			icon: "settings",
		},
	];

	onMount(() => {
		try {
			const saved = localStorage.getItem("commons_sidebar_pinned");
			if (saved !== null) {
				isMiniPinned = saved === "true";
			}
		} catch (_) {}

		async function loadUser() {
			try {
				const { data } = await supabase.auth.getUser();
				if (data?.user?.email) {
					userEmail = data.user.email;
					userInitial = (
						data.user.user_metadata?.full_name?.[0] ||
						data.user.email[0] ||
						"U"
					).toUpperCase();
				}
			} catch (err) {
				console.error("Error fetching user", err);
			}
		}

		loadUser();

		function handleOutsideClick(event: MouseEvent) {
			const target = event.target as HTMLElement | null;
			if (
				isMenuOpen &&
				target &&
				!target.closest(".user-menu-container")
			) {
				isMenuOpen = false;
			}
		}

		function handleKeydown(event: KeyboardEvent) {
			if (event.key === "Escape") {
				if (isMenuOpen) isMenuOpen = false;
				if (isMobileNavOpen) isMobileNavOpen = false;
			}
		}

		window.addEventListener("click", handleOutsideClick);
		window.addEventListener("keydown", handleKeydown);

		return () => {
			window.removeEventListener("click", handleOutsideClick);
			window.removeEventListener("keydown", handleKeydown);
		};
	});

	function toggleMenu() {
		isMenuOpen = !isMenuOpen;
	}

	function closeMobileNav() {
		isMobileNavOpen = false;
	}

	$effect(() => {
		if (typeof document === "undefined") return;
		document.body.style.overflow = isMobileNavOpen ? "hidden" : "";
		return () => {
			document.body.style.overflow = "";
		};
	});

	async function handleSignOut() {
		isLoggingOut = true;
		try {
			await supabase.auth.signOut();
			if (typeof window !== "undefined") {
				window.location.href = "/login";
			}
		} catch (err) {
			console.error("Error signing out", err);
			isLoggingOut = false;
		}
	}
</script>

{#snippet navIcon(iconName: string)}
	{#if iconName === "home"}
		<svg
			class="sidebar-icon"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="2"
			stroke-linecap="round"
			stroke-linejoin="round"
		>
			<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
			<polyline points="9 22 9 12 15 12 15 22" />
		</svg>
	{:else if iconName === "notes"}
		<svg
			class="sidebar-icon"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="2"
			stroke-linecap="round"
			stroke-linejoin="round"
		>
			<path
				d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"
			/>
			<polyline points="14 2 14 8 20 8" />
			<line x1="16" y1="13" x2="8" y2="13" />
			<line x1="16" y1="17" x2="8" y2="17" />
			<line x1="10" y1="9" x2="8" y2="9" />
		</svg>
	{:else if iconName === "tasks"}
		<svg
			class="sidebar-icon"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="2"
			stroke-linecap="round"
			stroke-linejoin="round"
		>
			<path d="M9 11l3 3L22 4" />
			<path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
		</svg>
	{:else if iconName === "flashcards"}
		<svg
			class="sidebar-icon"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="2"
			stroke-linecap="round"
			stroke-linejoin="round"
		>
			<rect x="2" y="7" width="16" height="13" rx="2" />
			<path d="M6 3h14a2 2 0 0 1 2 2v12" />
		</svg>
	{:else if iconName === "liturgical"}
		<svg
			class="sidebar-icon"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="2"
			stroke-linecap="round"
			stroke-linejoin="round"
		>
			<rect x="3" y="4" width="18" height="18" rx="2" />
			<line x1="16" y1="2" x2="16" y2="6" />
			<line x1="8" y1="2" x2="8" y2="6" />
			<line x1="3" y1="10" x2="21" y2="10" />
			<path d="M12 13v6M9.5 15.5h5" />
		</svg>
	{:else if iconName === "music"}
		<svg
			class="sidebar-icon"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="2"
			stroke-linecap="round"
			stroke-linejoin="round"
		>
			<path d="M9 18V5l12-2v13" />
			<circle cx="6" cy="18" r="3" />
			<circle cx="18" cy="16" r="3" />
		</svg>
	{:else if iconName === "movies"}
		<svg
			class="sidebar-icon"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="2"
			stroke-linecap="round"
			stroke-linejoin="round"
		>
			<rect x="2" y="4" width="20" height="16" rx="2" />
			<path d="M7 4v16M17 4v16M2 8h5M2 12h20M2 16h5M17 8h5M17 16h5" />
		</svg>
	{:else if iconName === "erd"}
		<svg
			class="sidebar-icon"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="2"
			stroke-linecap="round"
			stroke-linejoin="round"
		>
			<rect x="3" y="3" width="7" height="6" rx="1" />
			<rect x="14" y="3" width="7" height="6" rx="1" />
			<rect x="8.5" y="15" width="7" height="6" rx="1" />
			<path d="M10 6h4M6.5 9v3h11V9M12 12v3" />
		</svg>
	{:else if iconName === "assets"}
		<svg
			class="sidebar-icon"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="2"
			stroke-linecap="round"
			stroke-linejoin="round"
		>
			<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
			<path d="m3.3 7 8.7 5 8.7-5" />
			<path d="M12 22V12" />
		</svg>
	{:else if iconName === "pantry"}
		<svg
			class="sidebar-icon"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="2"
			stroke-linecap="round"
			stroke-linejoin="round"
		>
			<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
			<path d="M3 6h18" />
			<path d="M16 10a4 4 0 0 1-8 0" />
		</svg>
	{:else if iconName === "medicine"}
		<svg
			class="sidebar-icon"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="2"
			stroke-linecap="round"
			stroke-linejoin="round"
		>
			<path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z" />
			<path d="m8.5 8.5 7 7" />
		</svg>
	{:else if iconName === "settings"}
		<svg
			class="sidebar-icon"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="2"
			stroke-linecap="round"
			stroke-linejoin="round"
		>
			<path
				d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"
			/>
			<circle cx="12" cy="12" r="3" />
		</svg>
	{/if}
{/snippet}

<div class="app-layout">
	<!-- Mobile Top Bar (<768px) -->
	<header class="mobile-topbar">
		<button
			type="button"
			class="mobile-menu-btn"
			aria-label="Toggle navigation menu"
			onclick={() => (isMobileNavOpen = !isMobileNavOpen)}
		>
			<svg
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
				class="menu-icon"
			>
				<line x1="3" y1="12" x2="21" y2="12" />
				<line x1="3" y1="6" x2="21" y2="6" />
				<line x1="3" y1="18" x2="21" y2="18" />
			</svg>
		</button>

		<div class="mobile-brand">
			<CommonsLogo variant="mark" size="sm" href="/home" />
			<span class="mobile-brand-title">The Commons</span>
		</div>

		<div class="mobile-actions">
			<ThemeSelector />
		</div>
	</header>

	<!-- Mobile Backdrop Overlay -->
	{#if isMobileNavOpen}
		<button
			type="button"
			class="sidebar-backdrop"
			aria-label="Close navigation"
			onclick={closeMobileNav}
		></button>
	{/if}

	<!-- Left Side Navigation -->
	<aside
		class="app-sidebar"
		class:open={isMobileNavOpen}
		class:pinned={isMiniPinned}
	>
		<div class="sidebar-header">
			<a href="/home" class="sidebar-brand" onclick={closeMobileNav}>
				<div class="brand-logo-wrapper">
					<CommonsLogo variant="mark" size="sm" />
				</div>
				<div class="brand-text">
					<span class="brand-title">The Commons</span>
					<span class="brand-sub">Workspace</span>
				</div>
			</a>
			<button
				type="button"
				class="pin-toggle-btn"
				onclick={togglePin}
				aria-label={isMiniPinned
					? "Collapse sidebar"
					: "Pin sidebar open"}
				title={isMiniPinned ? "Collapse sidebar" : "Pin sidebar open"}
			>
				<svg
					class="pin-icon"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
				>
					{#if isMiniPinned}
						<polyline points="11 17 6 12 11 7" />
						<polyline points="18 17 13 12 18 7" />
					{:else}
						<polyline points="13 17 18 12 13 7" />
						<polyline points="6 17 11 12 6 7" />
					{/if}
				</svg>
			</button>
		</div>

		<nav class="sidebar-nav" aria-label="Main Navigation">
			<div class="nav-section-label">Navigation</div>
			{#each navItems as item}
				{@const isActive =
					page.url.pathname === item.path ||
					(item.path !== "/home" &&
						page.url.pathname.startsWith(item.path))}
				<div class="nav-group">
					<a
						href={item.children ? item.children[0].path : item.path}
						class="nav-link"
						class:active={isActive}
						onclick={closeMobileNav}
						title={item.label}
					>
						<span class="nav-icon-wrapper">
							{@render navIcon(item.icon)}
						</span>
						<span class="nav-label">{item.label}</span>
					</a>
					{#if item.children}
						<div class="nav-children" aria-label="{item.label} sub-pages">
							{#each item.children as child}
								{@const isChildActive =
									page.url.pathname === child.path ||
									page.url.pathname.startsWith(child.path + "/")}
								<a
									href={child.path}
									class="nav-child-link"
									class:active={isChildActive}
									onclick={closeMobileNav}
								>
									{child.label}
								</a>
							{/each}
						</div>
					{/if}
				</div>
			{/each}
		</nav>

		<!-- Sidebar Footer: Theme and Account -->
		<div class="sidebar-footer">
			<div class="theme-row">
				<span class="theme-label">Theme</span>
				<ThemeSelector />
			</div>

			<div class="user-menu-container">
				<button
					type="button"
					class="user-profile-button"
					class:active={isMenuOpen}
					onclick={toggleMenu}
					aria-expanded={isMenuOpen}
					aria-haspopup="true"
					aria-label="Account menu"
				>
					<div class="user-avatar">
						<span class="avatar-initial">{userInitial}</span>
					</div>
					<div class="user-meta">
						<span class="user-display-name"
							>{userEmail
								? userEmail.split("@")[0]
								: "Account"}</span
						>
						<span class="user-email-text" title={userEmail || ""}
							>{userEmail || "Personal"}</span
						>
					</div>
					<svg
						class="chevron-icon"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
					>
						<polyline points="6 9 12 15 18 9" />
					</svg>
				</button>

				{#if isMenuOpen}
					<div class="user-dropdown" role="menu">
						{#if userEmail}
							<div class="dropdown-header">
								<span class="user-label">Signed in as</span>
								<span class="user-email" title={userEmail}
									>{userEmail}</span
								>
							</div>
							<div class="dropdown-divider"></div>
						{/if}

						<a
							href="/settings"
							class="dropdown-item"
							onclick={() => {
								isMenuOpen = false;
								closeMobileNav();
							}}
							role="menuitem"
						>
							<svg
								class="dropdown-icon"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
							>
								<path
									d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
								/>
								<circle cx="12" cy="12" r="3" />
							</svg>
							<span>Settings</span>
						</a>

						<div class="dropdown-divider"></div>

						<button
							type="button"
							class="dropdown-item logout-item"
							onclick={handleSignOut}
							disabled={isLoggingOut}
							role="menuitem"
						>
							<svg
								class="dropdown-icon"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
							>
								<path
									d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"
								/>
								<polyline points="16 17 21 12 16 7" />
								<line x1="21" y1="12" x2="9" y2="12" />
							</svg>
							<span
								>{isLoggingOut
									? "Signing out..."
									: "Log out"}</span
							>
						</button>
					</div>
				{/if}
			</div>
		</div>
	</aside>

	<!-- Main Content Area -->
	<main class="main-content">
		<div
			class="content-wrapper"
			class:full-width={page.url.pathname.startsWith("/faith") || page.url.pathname.startsWith("/liturgical")}
			class:full-bleed={page.url.pathname.startsWith("/wiki") || page.url.pathname.startsWith("/quick-note") || page.url.pathname.startsWith("/movies") || (page.url.pathname.startsWith("/erd/") && page.url.pathname.includes("/groups/"))}
		>
			{@render children()}
		</div>
	</main>
	<GlobalMusicPlayer />
</div>

<style>
	.app-layout {
		min-height: 100dvh;
		display: flex;
		background-color: var(--bg-primary);
	}

	/* Topbar for mobile viewports */
	.mobile-topbar {
		display: none;
	}

	/* Side Navigation Container */
	.app-sidebar {
		width: 60px;
		flex-shrink: 0;
		background-color: var(--bg-secondary);
		border-right: 1px solid var(--border-subtle);
		display: flex;
		flex-direction: column;
		position: sticky;
		top: 0;
		height: 100dvh;
		box-sizing: border-box;
		z-index: 40;
		transition:
			width 0.2s cubic-bezier(0.16, 1, 0.3, 1),
			box-shadow 0.2s cubic-bezier(0.16, 1, 0.3, 1);
	}

	@media (min-width: 769px) {
		/* Expand on hover without shifting page content */
		.app-sidebar:hover:not(.pinned) {
			width: 240px;
			box-shadow: 4px 0 24px rgba(0, 0, 0, 0.12);
		}

		/* Pinned open */
		.app-sidebar.pinned {
			width: 240px;
		}

		/* In mini mode (when not hovered and not pinned), clip horizontal overflow */
		.app-sidebar:not(:hover):not(.pinned) {
			overflow-x: hidden;
		}
	}

	.sidebar-header {
		padding: 1rem 0.5rem;
		border-bottom: 1px solid var(--border-subtle);
		display: flex;
		align-items: center;
		justify-content: space-between;
		min-height: 57px;
		box-sizing: border-box;
	}

	.sidebar-brand {
		display: flex;
		align-items: center;
		gap: 0.625rem;
		text-decoration: none;
		color: var(--text-primary);
		min-width: 0;
		overflow: hidden;
	}

	.brand-logo-wrapper {
		width: 32px;
		height: 32px;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.pin-toggle-btn {
		background: transparent;
		border: none;
		color: var(--text-muted);
		padding: 0.25rem;
		border-radius: var(--radius-sm);
		cursor: pointer;
		display: none;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		transition:
			color 0.15s ease,
			background-color 0.15s ease;
	}

	.pin-toggle-btn:hover {
		color: var(--text-primary);
		background-color: var(--bg-tertiary);
	}

	.pin-icon {
		width: 14px;
		height: 14px;
	}

	@media (min-width: 769px) {
		.app-sidebar:hover .pin-toggle-btn,
		.app-sidebar.pinned .pin-toggle-btn {
			display: flex;
		}
	}

	.brand-text {
		display: flex;
		flex-direction: column;
		line-height: 1.2;
		white-space: nowrap;
		opacity: 0;
		transition: opacity 0.15s ease;
		pointer-events: none;
	}

	.app-sidebar:hover .brand-text,
	.app-sidebar.pinned .brand-text {
		opacity: 1;
		pointer-events: auto;
	}

	.brand-title {
		font-size: 0.875rem;
		font-weight: 600;
		letter-spacing: -0.01em;
		color: var(--text-primary);
	}

	.brand-sub {
		font-size: 0.6875rem;
		color: var(--text-muted);
		text-transform: uppercase;
		letter-spacing: 0.04em;
	}

	.sidebar-nav {
		flex: 1;
		padding: 0.75rem 0.5rem;
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		overflow-y: auto;
		overflow-x: hidden;
		scrollbar-width: thin;
	}

	.nav-section-label {
		font-size: 0.6875rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: var(--text-muted);
		padding: 0.375rem 0.5rem 0.25rem;
		white-space: nowrap;
		opacity: 0;
		height: 16px;
		transition: opacity 0.15s ease;
		overflow: hidden;
	}

	.app-sidebar:hover .nav-section-label,
	.app-sidebar.pinned .nav-section-label {
		opacity: 1;
	}

	.nav-link {
		display: flex;
		align-items: center;
		gap: 0.625rem;
		padding: 0.5rem;
		border-radius: var(--radius-sm);
		color: var(--text-secondary);
		text-decoration: none;
		font-size: 0.8125rem;
		font-weight: 450;
		transition:
			background-color 0.15s ease,
			color 0.15s ease;
		white-space: nowrap;
	}

	.nav-link:hover {
		background-color: var(--bg-tertiary);
		color: var(--text-primary);
	}

	.nav-link.active {
		background-color: var(--bg-tertiary);
		color: var(--primary);
		font-weight: 600;
	}

	.nav-icon-wrapper {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 26px;
		height: 26px;
		flex-shrink: 0;
	}

	.sidebar-icon {
		width: 17px;
		height: 17px;
	}

	.nav-label {
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		opacity: 0;
		transition: opacity 0.15s ease;
	}

	.app-sidebar:hover .nav-label,
	.app-sidebar.pinned .nav-label {
		opacity: 1;
	}

	.nav-group {
		display: flex;
		flex-direction: column;
	}

	.nav-children {
		display: none;
		flex-direction: column;
		gap: 1px;
		margin: 2px 0 4px 20px;
		padding-left: 12px;
		border-left: 1px solid var(--border-subtle);
	}

	.app-sidebar:hover .nav-children,
	.app-sidebar.pinned .nav-children,
	.app-sidebar.open .nav-children {
		display: flex;
	}

	.nav-child-link {
		display: block;
		padding: 0.34rem 0.5rem;
		border-radius: var(--radius-sm);
		font-size: 0.775rem;
		font-weight: 450;
		color: var(--text-muted);
		text-decoration: none;
		white-space: nowrap;
		transition:
			background-color 0.15s ease,
			color 0.15s ease;
	}

	.nav-child-link:hover {
		background-color: var(--bg-tertiary);
		color: var(--text-primary);
	}

	.nav-child-link.active {
		background-color: var(--bg-tertiary);
		color: var(--primary);
		font-weight: 600;
	}

	/* Sidebar Bottom Section */
	.sidebar-footer {
		padding: 0.75rem 0.5rem;
		border-top: 1px solid var(--border-subtle);
		display: flex;
		flex-direction: column;
		gap: 0.625rem;
		background-color: var(--bg-secondary);
	}

	.theme-row {
		display: flex;
		align-items: center;
		justify-content: flex-start;
		gap: 0.5rem;
		padding: 0 0.25rem;
		min-height: 28px;
	}

	.sidebar-footer :global(.theme-dropdown) {
		top: auto;
		bottom: calc(100% + 8px);
		right: auto;
		left: 0;
	}

	.theme-label {
		font-size: 0.75rem;
		color: var(--text-muted);
		opacity: 0;
		white-space: nowrap;
		display: none;
		transition: opacity 0.15s ease;
	}

	.app-sidebar:hover .theme-label,
	.app-sidebar.pinned .theme-label {
		opacity: 1;
		display: inline-block;
	}

	.app-sidebar:hover .theme-row,
	.app-sidebar.pinned .theme-row {
		justify-content: space-between;
	}

	.user-menu-container {
		position: relative;
	}

	.user-profile-button {
		width: 100%;
		display: flex;
		align-items: center;
		gap: 0.625rem;
		padding: 0.375rem 0.5rem;
		border-radius: var(--radius-sm);
		background: transparent;
		border: 1px solid transparent;
		color: var(--text-primary);
		cursor: pointer;
		text-align: left;
		transition:
			background-color 0.15s ease,
			border-color 0.15s ease;
		box-sizing: border-box;
	}

	.user-profile-button:hover,
	.user-profile-button.active {
		background-color: var(--bg-tertiary);
		border-color: var(--border-subtle);
	}

	.user-avatar {
		width: 28px;
		height: 28px;
		border-radius: var(--radius-full);
		background-color: var(--bg-tertiary);
		border: 1px solid var(--border-subtle);
		color: var(--primary);
		font-size: 0.75rem;
		font-weight: 600;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.avatar-initial {
		line-height: 1;
	}

	.user-meta {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		line-height: 1.15;
		opacity: 0;
		white-space: nowrap;
		transition: opacity 0.15s ease;
	}

	.app-sidebar:hover .user-meta,
	.app-sidebar.pinned .user-meta {
		opacity: 1;
	}

	.user-display-name {
		font-size: 0.75rem;
		font-weight: 500;
		color: var(--text-primary);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.user-email-text {
		font-size: 0.6875rem;
		color: var(--text-muted);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.chevron-icon {
		width: 14px;
		height: 14px;
		color: var(--text-muted);
		flex-shrink: 0;
		opacity: 0;
		transition: opacity 0.15s ease;
	}

	.app-sidebar:hover .chevron-icon,
	.app-sidebar.pinned .chevron-icon {
		opacity: 1;
	}

	/* User Dropdown */
	.user-dropdown {
		position: absolute;
		bottom: calc(100% + 6px);
		left: 0;
		right: 0;
		background-color: var(--bg-secondary);
		border: 1px solid var(--border-subtle);
		border-radius: var(--radius-md);
		box-shadow:
			0 4px 16px rgba(0, 0, 0, 0.08),
			0 1px 3px rgba(0, 0, 0, 0.04);
		padding: 0.375rem;
		z-index: 100;
		display: flex;
		flex-direction: column;
		animation: fadeIn 0.12s ease-out;
	}

	@keyframes fadeIn {
		from {
			opacity: 0;
			transform: translateY(4px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	.dropdown-header {
		padding: 0.5rem 0.625rem 0.375rem;
		display: flex;
		flex-direction: column;
		gap: 0.125rem;
	}

	.user-label {
		font-size: 0.6875rem;
		color: var(--text-muted);
		text-transform: uppercase;
		letter-spacing: 0.04em;
	}

	.user-email {
		font-size: 0.75rem;
		color: var(--text-primary);
		font-weight: 500;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.dropdown-divider {
		height: 1px;
		background-color: var(--border-subtle);
		margin: 0.25rem 0;
	}

	.dropdown-item {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.4375rem 0.625rem;
		font-size: 0.8125rem;
		color: var(--text-primary);
		border-radius: var(--radius-sm);
		text-decoration: none;
		background: transparent;
		border: none;
		width: 100%;
		text-align: left;
		cursor: pointer;
		transition:
			background-color 0.15s ease,
			color 0.15s ease;
		box-sizing: border-box;
	}

	.dropdown-item:hover {
		background-color: var(--bg-tertiary);
	}

	.dropdown-icon {
		width: 14px;
		height: 14px;
		color: var(--text-secondary);
		flex-shrink: 0;
	}

	.logout-item {
		color: var(--danger);
	}

	.logout-item .dropdown-icon {
		color: var(--danger);
	}

	.logout-item:hover:not(:disabled) {
		background-color: #fee2e2;
		color: var(--danger);
	}

	.logout-item:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}

	/* Main Content Area */
	.main-content {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		overflow-x: hidden;
	}

	.content-wrapper {
		width: 100%;
		max-width: 1100px;
		margin: 0 auto;
		padding: clamp(0.375rem, 1.5vw, 1.25rem) clamp(0.375rem, 2vw, 1.75rem) clamp(1rem, 4vw, 3rem);
		box-sizing: border-box;
	}

	.content-wrapper.full-width {
		max-width: none;
	}

	.content-wrapper.full-bleed {
		max-width: none;
		padding: 0;
		flex: 1;
		display: flex;
		flex-direction: column;
		min-height: 0;
	}

	/* Mobile responsive styles */
	@media (max-width: 768px) {
		.app-layout {
			flex-direction: column;
		}

		.mobile-topbar {
			position: sticky;
			top: 0;
			z-index: 50;
			height: 48px;
			background-color: var(--bg-secondary);
			border-bottom: 1px solid var(--border-subtle);
			display: flex;
			align-items: center;
			justify-content: space-between;
			padding: 0 0.875rem;
		}

		.mobile-menu-btn {
			background: transparent;
			border: none;
			padding: 0.375rem;
			display: flex;
			align-items: center;
			justify-content: center;
			cursor: pointer;
			color: var(--text-primary);
			border-radius: var(--radius-sm);
		}

		.mobile-menu-btn:hover {
			background-color: var(--bg-tertiary);
		}

		.menu-icon {
			width: 20px;
			height: 20px;
		}

		.mobile-brand {
			display: flex;
			align-items: center;
			gap: 0.5rem;
		}

		.mobile-brand-title {
			font-size: 0.875rem;
			font-weight: 600;
			color: var(--text-primary);
		}

		.mobile-actions {
			display: flex;
			align-items: center;
		}

		.app-sidebar {
			position: fixed;
			top: 0;
			left: 0;
			bottom: 0;
			width: min(260px, 82vw);
			height: 100dvh;
			overflow-y: auto;
			padding-bottom: env(safe-area-inset-bottom, 0px);
			transform: translateX(-100%);
			transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1);
			z-index: 60;
			box-shadow: none;
		}

		.app-sidebar.open {
			transform: translateX(0);
			box-shadow: 0 0 24px rgba(0, 0, 0, 0.15);
		}

		.app-sidebar .brand-text,
		.app-sidebar .nav-section-label,
		.app-sidebar .nav-label,
		.app-sidebar .theme-label,
		.app-sidebar .theme-row,
		.app-sidebar .user-meta,
		.app-sidebar .chevron-icon {
			opacity: 1;
			width: auto;
			pointer-events: auto;
		}

		.sidebar-backdrop {
			position: fixed;
			inset: 0;
			background-color: rgba(0, 0, 0, 0.35);
			z-index: 55;
			border: none;
			padding: 0;
			cursor: pointer;
		}

		.content-wrapper {
			padding: 0.875rem 1rem calc(env(safe-area-inset-bottom, 0px) + 2rem);
		}

		.content-wrapper.full-width {
		max-width: none;
	}

	.content-wrapper.full-bleed {
			padding: 0;
		}
	}
</style>
