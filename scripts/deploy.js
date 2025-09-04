async function main() {
  const [deployer] = await ethers.getSigners();
  
  console.log("Deploying contracts with the account:", deployer.address);
  console.log("Account balance:", (await deployer.getBalance()).toString());

  const Voting = await ethers.getContractFactory("Voting");
  const voting = await Voting.deploy();
  
  await voting.deployed();

  console.log("Voting contract deployed to:", voting.address);
  
  // Salvar ABI e endereço em um arquivo
  const fs = require('fs');
  const contractInfo = {
    address: voting.address,
    abi: JSON.parse(voting.interface.format('json'))
  };
  
  fs.writeFileSync('contract-info.json', JSON.stringify(contractInfo, null, 2));
  console.log("Contract info saved to contract-info.json");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
