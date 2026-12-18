const FetchAPI = {
	baseURL: window.ABlocksGlobal?.rest_url,

	async request(
		url,
		{ method = 'GET', params = {}, data = null, headers = {} } = {}
	) {
		let fullUrl = `${ this.baseURL }${ url }`;

		if ( Object.keys( params ).length ) {
			const query = new URLSearchParams( params ).toString();
			fullUrl += `?${ query }`;
		}

		const options = {
			method,
			headers: {
				'X-WP-Nonce': window.ABlocksGlobal?.nonce,
				...headers,
			},
			credentials: 'same-origin',
		};

		if ( method !== 'GET' && data ) {
			if ( data instanceof FormData ) {
				options.body = data;
			} else {
				options.headers[ 'Content-Type' ] = 'application/json';
				options.body = JSON.stringify( data );
			}
		}

		const response = await fetch( fullUrl, options );

		if ( ! response.ok ) {
			throw new Error( `HTTP error: ${ response.status }` );
		}

		return {
			data: await response.json(),
		};
	},

	get( url, params = {}, options = {} ) {
		return this.request( url, { method: 'GET', params, ...options } );
	},

	post( url, data = {}, options = {} ) {
		return this.request( url, { method: 'POST', data, ...options } );
	},

	delete( url, data = {}, options = {} ) {
		return this.request( url, { method: 'DELETE', data, ...options } );
	},

	put( url, data = {}, options = {} ) {
		return this.request( url, { method: 'PUT', data, ...options } );
	},

	patch( url, data = {}, options = {} ) {
		return this.request( url, { method: 'PATCH', data, ...options } );
	},
};

export default FetchAPI;
