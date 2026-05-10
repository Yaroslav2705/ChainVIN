import { useConnect, useDisconnect, useConnection } from 'wagmi';
import { injected } from 'wagmi';
import { Button } from './Button';
import { formatAddress } from '../lib/format';

export function ConnectButton() {
  const { address, isConnected } = useConnection();
  const { connect, isPending } = useConnect();
  const { disconnect } = useDisconnect();

  if (isConnected && address) {
    return (
      <Button variant="secondary" onClick={() => disconnect()}>
        {formatAddress(address)} · Disconnect
      </Button>
    );
  }

  return (
    <Button loading={isPending} onClick={() => connect({ connector: injected() })}>
      Connect Wallet
    </Button>
  );
}
