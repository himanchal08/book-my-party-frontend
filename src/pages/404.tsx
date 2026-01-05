/* eslint-disable no-mixed-spaces-and-tabs */
import React from 'react';
import { Layout } from '@/components';

export default function FourOhFour() {
	return (
		<Layout>
			<div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
				<div style={{ textAlign: 'center' }}>
					<h1>Oops! Page Not Found</h1>
					<p>We&apos;re sorry, but the page you&apos;re looking for cannot be found.</p>
					<p>It may have been moved, deleted, or temporarily unavailable.</p>
				</div>
			</div>
		</Layout>
	);
}