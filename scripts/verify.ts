import { ethers } from "hardhat";
import * as fs from "fs";
import * as path from "path";

async function main(){
    // Read files fresh to avoid caching issues
    const proof = JSON.parse(fs.readFileSync(path.join(__dirname, "../build/proof.json"), "utf-8"));
    const publicSignals = JSON.parse(fs.readFileSync(path.join(__dirname, "../build/public.json"), "utf-8"));
    
    // Deploy the verifier first
    const Verifier = await ethers.getContractFactory("Groth16Verifier");
    const verifier = await Verifier.deploy();
    await verifier.waitForDeployment();
    
    const verifierAddress = await verifier.getAddress();
    console.log("Verifier deployed to:", verifierAddress);

    const { pi_a, pi_b, pi_c } = proof as any;

    // Format proof for the verifier contract (snarkjs format)
    // pi_b needs special handling: swap the order within each pair
    const a: [bigint, bigint] = [BigInt(pi_a[0]), BigInt(pi_a[1])];
    const b: [[bigint, bigint], [bigint, bigint]] = [
        [BigInt(pi_b[0][1]), BigInt(pi_b[0][0])],
        [BigInt(pi_b[1][1]), BigInt(pi_b[1][0])]
    ];
    const c: [bigint, bigint] = [BigInt(pi_c[0]), BigInt(pi_c[1])];
    const pubSignals: [bigint] = [BigInt(publicSignals[0])];

    console.log("a:", a.map(x => "0x" + x.toString(16)));
    console.log("b:", b.map(pair => pair.map(x => "0x" + x.toString(16))));
    console.log("c:", c.map(x => "0x" + x.toString(16)));
    console.log("pubSignals:", pubSignals.map(x => "0x" + x.toString(16)));

    const result = await verifier.verifyProof(
        a,
        b,
        c,
        pubSignals
    );
    console.log("Proof valid:", result);
}

main().catch((error)=>{
    console.log(error);
    process.exitCode = 1;
})