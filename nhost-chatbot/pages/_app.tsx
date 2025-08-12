import type { AppProps } from 'next/app';
import { NhostProvider } from '@nhost/nextjs';
import { nhost } from '@/lib/nhost';
import { ApolloProvider } from '@apollo/client';
import { apolloClient } from '@/lib/apollo';

export default function MyApp({ Component, pageProps }: AppProps) {
  return (
    <NhostProvider nhost={nhost}>
      <ApolloProvider client={apolloClient}>
        <Component {...pageProps} />
      </ApolloProvider>
    </NhostProvider>
  );
}