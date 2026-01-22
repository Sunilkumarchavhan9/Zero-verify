pragma circom 2.0.0;

template SecretCheck() {
    signal input secret;
    signal input hash;

    signal computed;

    computed <== secret * secret;
    computed === hash;
}

component main {public [hash]} = SecretCheck();
