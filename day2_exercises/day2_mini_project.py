"""
Day 2 Mini Project: Personal Finance Tracker
"""

balance = 0

def add_income():
    global balance
    try:
        amount = float(input("Enter income amount: "))
        balance += amount
        print(f" Income added. New balance: {balance:.2f}")
    except ValueError:
        # triggered if the user types something that isn't a number
        print(" Invalid input. Please enter a number.")

def add_expense():
    """Asks for an expense amount and subtracts it from the balance."""
    global balance
    try:
        amount = float(input("Enter expense amount: "))
        balance -= amount
        print(f"Expense added. New balance: {balance:.2f}")
    except ValueError:
        print(" Invalid input. Please enter a number.")

def show_balance():
    """Prints the current balance."""
    print(f"💰 Current balance: {balance:.2f}")

def show_menu():
    """Prints the menu options."""
    print("\n===== Personal Finance Tracker =====")
    print("1. Add income")
    print("2. Add expense")
    print("3. Show balance")
    print("4. Exit")

while True:
    show_menu()
    choice = input("Choose an option  (1-4): ")

    if choice == "1":
        add_income()
    elif choice == "2":
        add_expense()
    elif choice == "3":
        show_balance()
    elif choice == "4":

# Bonus: show a final summary before exiting

        print(f"\n Final Summary: Your ending balance is {balance:.2f}")
        print(" Goodbye!")
        break
    else:
        print(" Invalid choice. Please enter a number from 1 to 4.")