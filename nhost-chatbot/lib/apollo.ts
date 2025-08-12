import { ApolloClient, InMemoryCache, HttpLink, split } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';
import { GraphQLWsLink } from '@apollo/client/link/subscriptions';
import { getMainDefinition } from '@apollo/client/utilities';
import { createClient } from 'graphql-ws';
import { nhost } from './nhost';

const graphqlHttpUrl =
  process.env.NEXT_PUBLIC_HASURA_GRAPHQL_URL ||
  (process.env.NEXT_PUBLIC_NHOST_BACKEND_URL
    ? `${process.env.NEXT_PUBLIC_NHOST_BACKEND_URL.replace(/\/$/, '')}/v1/graphql`
    : `https://${process.env.NEXT_PUBLIC_NHOST_SUBDOMAIN}.${process.env.NEXT_PUBLIC_NHOST_REGION}.nhost.run/v1/graphql`);

const graphqlWsUrl =
  process.env.NEXT_PUBLIC_HASURA_GRAPHQL_WS ||
  (process.env.NEXT_PUBLIC_NHOST_BACKEND_URL
    ? `${process.env.NEXT_PUBLIC_NHOST_BACKEND_URL.replace(/^http/, 'ws').replace(/\/$/, '')}/v1/graphql`
    : `wss://${process.env.NEXT_PUBLIC_NHOST_SUBDOMAIN}.${process.env.NEXT_PUBLIC_NHOST_REGION}.nhost.run/v1/graphql`);

const httpLink = new HttpLink({ uri: graphqlHttpUrl });

const authLink = setContext(async (_, { headers }) => {
  const jwtToken = await nhost.auth.getAccessToken();
  return {
    headers: {
      ...headers,
      authorization: jwtToken ? `Bearer ${jwtToken}` : '',
    },
  };
});

const wsLink = typeof window === 'undefined'
  ? null
  : new GraphQLWsLink(
      createClient({
        url: graphqlWsUrl,
        connectionParams: async () => {
          const jwtToken = await nhost.auth.getAccessToken();
          return {
            headers: {
              authorization: jwtToken ? `Bearer ${jwtToken}` : '',
            },
          };
        },
      })
    );

const splitLink = typeof window === 'undefined' || !wsLink
  ? authLink.concat(httpLink)
  : split(
      ({ query }) => {
        const definition = getMainDefinition(query);
        return (
          definition.kind === 'OperationDefinition' &&
          definition.operation === 'subscription'
        );
      },
      wsLink,
      authLink.concat(httpLink)
    );

export const apolloClient = new ApolloClient({
  link: splitLink,
  cache: new InMemoryCache(),
});