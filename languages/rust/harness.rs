// Reads the input from stdin, runs one part of a solution, and prints its answer.
// Anything the solution prints goes to stderr. AOC_SOLUTION says which to compile.
#![allow(unused)]

use std::fmt::Display;
use std::io::{Read, stdin};

mod helpers;

macro_rules! print { ($($arg:tt)*) => { eprint!($($arg)*) }; }
macro_rules! println { ($($arg:tt)*) => { eprintln!($($arg)*) }; }

#[cfg(feature = "editor")]
mod solutions;

mod solution {
    include!(env!("AOC_SOLUTION"));
}

fn main() {
    let part = std::env::args().nth(1);
    let mut input = String::new();
    stdin().read_to_string(&mut input).expect("input on stdin");
    let input = input.trim_end_matches('\n');

    match part.as_deref() {
        Some("1") => show(solution::part_one(input)),
        Some("2") => show(solution::part_two(input)),
        _ => panic!("the part must be 1 or 2"),
    }
}

fn show(answer: Option<impl Display>) {
    if let Some(answer) = answer {
        std::println!("{answer}");
    }
}
