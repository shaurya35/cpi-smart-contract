import { test, expect } from "bun:test";
import { LiteSVM } from "litesvm";
import {
    Keypair,
    PublicKey,
    SystemProgram,
    Transaction,
    TransactionInstruction,
} from "@solana/web3.js";

test("CPI works as expected", async () => {
    const svm = new LiteSVM();

    const doubleContract = PublicKey.unique();
    const cpiContract = PublicKey.unique();

    svm.addProgramFromFile(doubleContract, "./double.so");
    svm.addProgramFromFile(cpiContract, "./cpi.so");

    const userAcc = new Keypair();
    const dataAcc = new Keypair();

    svm.airdrop(userAcc.publicKey, BigInt(1000_000_000));

    createDataAccOnChain(svm, dataAcc, userAcc, doubleContract);

    const ix = new TransactionInstruction({
        keys: [
            { pubkey: dataAcc.publicKey, isSigner: false, isWritable: true },
            { pubkey: doubleContract, isSigner: false, isWritable: false },
        ],
        programId: cpiContract,
        data: Buffer.from(""),
    });

    const transaction = new Transaction().add(ix);
    transaction.recentBlockhash = svm.latestBlockhash();
    transaction.feePayer = userAcc.publicKey;
    transaction.sign(userAcc);
    svm.sendTransaction(transaction);

    const dataAccountData = svm.getAccount(dataAcc.publicKey);
    expect(dataAccountData?.data[0]).toBe(1);
    expect(dataAccountData?.data[1]).toBe(0);
    expect(dataAccountData?.data[2]).toBe(0);
    expect(dataAccountData?.data[3]).toBe(0);
});

function createDataAccOnChain(
    svm: LiteSVM,
    dataAccount: Keypair,
    payer: Keypair,
    contractPubkey: PublicKey,
) {
    const ixs = [
        SystemProgram.createAccount({
            fromPubkey: payer.publicKey,
            newAccountPubkey: dataAccount.publicKey,
            lamports: Number(svm.minimumBalanceForRentExemption(BigInt(4))),
            space: 4,
            programId: contractPubkey,
        }),
    ];
    const tx = new Transaction();
    tx.recentBlockhash = svm.latestBlockhash();
    tx.feePayer = payer.publicKey;
    tx.add(...ixs);
    tx.sign(payer, dataAccount);
    svm.sendTransaction(tx);
}
