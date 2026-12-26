( function () {
	if ( document.getElementById( 'recover-blocks-btn' ) ) {
		return;
	}

	const { __, sprintf } = wp.i18n;

	const getBrokenBlocks = () => {
		const blocks = wp.data.select( 'core/block-editor' ).getBlocks();
		return blocks.filter( ( block ) => {
			const blockType = wp.blocks.getBlockType( block.name );
			return ! block.name || ! blockType || block.blockType === null;
		} );
	};

	const getRecoveryButtons = () => {
		return Array.from(
			document.querySelectorAll(
				'.block-editor-warning__actions button.components-button.is-primary'
			)
		);
	};

	// Create button
	const btn = document.createElement( 'button' );
	btn.id = 'recover-blocks-btn';
	btn.textContent = __( 'Recover Blocks', 'ablocks' );
	btn.style.position = 'fixed';
	btn.style.bottom = '20px';
	btn.style.left = '20px';
	btn.style.zIndex = '9999';
	btn.style.padding = '10px 16px';
	btn.style.background = '#0085ba';
	btn.style.color = '#fff';
	btn.style.border = 'none';
	btn.style.borderRadius = '6px';
	btn.style.cursor = 'pointer';
	btn.style.boxShadow = '0 2px 8px rgba(0,0,0,0.2)';

	let recoveryInProgress = false;
	let cancelRequested = false;
	let queue = [];

	const startRecovery = ( buttonEl ) => {
		if ( recoveryInProgress ) {
			cancelRequested = true;
			buttonEl.textContent = __(
				'Recovery Canceled — Retry',
				'ablocks'
			);
			recoveryInProgress = false;
			return;
		}

		const buttons = getRecoveryButtons();
		if ( buttons.length === 0 ) {
			buttonEl.textContent = __( '✅ All Blocks Valid', 'ablocks' );
			return;
		}

		queue = [ ...buttons ];
		recoveryInProgress = true;
		cancelRequested = false;

		const total = queue.length;
		let done = 0;

		const step = () => {
			if ( cancelRequested ) {
				cancelRequested = false;
				recoveryInProgress = false;
				queue = [];
				return;
			}

			const next = queue.shift();
			if ( next ) {
				next.click();
				done++;
				buttonEl.textContent = sprintf(
					/* translators: 1: number of blocks recovered so far, 2: total number of blocks to recover */
					__(
						'Recovering (%1$d/%2$d) – Click to Cancel',
						'ablocks'
					),
					done,
					total
				);
				setTimeout( step, 10 );
			} else {
				const remaining = getBrokenBlocks().length;
				if ( remaining === 0 ) {
					const buttons = getRecoveryButtons();
					if ( buttons.length ) {
						buttonEl.textContent = __(
							'Some Blocks Still Broken – Retry',
							'ablocks'
						);
					} else {
						buttonEl.textContent = __(
							'✅ All Blocks Valid',
							'ablocks'
						);
					}
				} else {
					buttonEl.textContent = __(
						'Some Blocks Still Broken – Retry',
						'ablocks'
					);
				}
				recoveryInProgress = false;
			}
		};

		step();
	};

	btn.onclick = () => startRecovery( btn );

	document.body.appendChild( btn );
} )();
