<script lang="ts">
	// Three bars that move while a track plays.
</script>

<span aria-hidden="true"><i></i><i></i><i></i></span>

<style>
	span {
		display: flex;
		align-items: end;
		gap: 2px;
		width: 0.875rem;
		height: 0.875rem;
	}

	i {
		flex: 1;
		height: 100%;
		border-radius: 1px;
		background: currentColor;
		transform-origin: bottom;
		animation: bounce 900ms ease-in-out infinite alternate;
	}

	i:nth-child(2) {
		animation-delay: -500ms;
	}

	i:nth-child(3) {
		animation-delay: -250ms;
	}

	@keyframes bounce {
		from {
			transform: scaleY(0.25);
		}
		to {
			transform: scaleY(1);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		i {
			animation: none;
			transform: scaleY(0.9);
		}

		i:nth-child(2) {
			transform: scaleY(0.5);
		}
	}
</style>
