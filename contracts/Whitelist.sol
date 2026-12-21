//SPDX-License-Identifier: MIT

pragma solidity ^0.8.0;

/// @title Whitelist
/// @notice Lets wallets self-register for a capped whitelist (e.g. an NFT presale).
contract Whitelist {
    uint8 public maxWhitelistedAddresses; // Max number of whitelisted addresses allowed

    mapping(address => bool) public whitelistedAddresses;

    uint8 public numAddressesWhitelisted; // to keep track of how many addresses have been whitelisted

    /// @notice Emitted when a wallet joins the whitelist; the UI listens for it.
    event AddressWhitelisted(address indexed account, uint8 numAddressesWhitelisted);

    constructor(uint8 _maxWhitelistedAddresses) {
        maxWhitelistedAddresses = _maxWhitelistedAddresses;
    }

    function addAddressToWhitelist() public {
        require(
            !whitelistedAddresses[msg.sender],
            "Sender has already been whitelisted"
        );
        require(
            numAddressesWhitelisted < maxWhitelistedAddresses,
            "More addresses cant be added, limit reached"
        );
        whitelistedAddresses[msg.sender] = true;
        numAddressesWhitelisted += 1;
        emit AddressWhitelisted(msg.sender, numAddressesWhitelisted);
    }
}
