use solana_program::{
    account_info::AccountInfo, 
    entrypoint::ProgramResult,
    pubkey::Pubkey,
    entrypoint,
};

entrypoint!(process_instruction);

pub fn process_instruction(
    publicKey: &Pubkey,
    accounts: &[AccountInfo],
    instruction_data: &[u8]
) -> ProgramResult {

    OK(())
}