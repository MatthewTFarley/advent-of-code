/// Splits the input into lines.
pub fn lines(input: &str) -> Vec<&str> {
    input.split('\n').collect()
}

/// Splits the input into the sections between blank lines.
pub fn blocks(input: &str) -> Vec<&str> {
    input.split("\n\n").collect()
}

/// Finds every integer. A dash after a digit is a range, not a sign.
pub fn integers(input: &str) -> Vec<i64> {
    let bytes = input.as_bytes();
    let digit = |at: usize| bytes.get(at).is_some_and(u8::is_ascii_digit);
    let mut found = Vec::new();
    let mut at = 0;
    while at < bytes.len() {
        if !digit(at) {
            at += 1;
            continue;
        }
        let signed = at > 0 && bytes[at - 1] == b'-' && !(at > 1 && digit(at - 2));
        let start = if signed { at - 1 } else { at };
        while digit(at) {
            at += 1;
        }
        found.push(input[start..at].parse().expect("an integer that fits in 64 bits"));
    }
    found
}

/// Splits the input into rows of characters.
pub fn grid(input: &str) -> Vec<Vec<char>> {
    lines(input).iter().map(|line| line.chars().collect()).collect()
}
