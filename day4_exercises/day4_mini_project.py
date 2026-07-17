
"""
Day 4 Mini Project (Capstone): Addis Bank Account System (Version 1)
"""
 
 

class BankAccount:
 
    def __init__(self, account_number, owner, balance=0):
        self.account_number = account_number
        self.owner = owner
        self.__balance = balance  
 
    @property
    def balance(self):
        return self.__balance
 
    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("Deposit amount must be positive.")
        self.__balance += amount
        return self.__balance
 
    def withdraw(self, amount):
        if amount <= 0:
            raise ValueError("Withdrawal amount must be positive.")
        if amount > self.__balance:
            raise ValueError("Insufficient funds.")
        self.__balance -= amount
        return self.__balance
 
    def info(self):
        return (f"Account Number: {self.account_number}\n"
                f"Owner: {self.owner}\n"
                f"Balance: {self.__balance}\n"
                f"Type: {self.__class__.__name__}")
 
 