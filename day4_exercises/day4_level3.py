
"""Day 4 Exercises - Level 3: Advanced """


# Exercise 7: Full Bank Account with Properties

class BankAccount:
    """A robust bank account class with full encapsulation."""

    def __init__(self, owner, balance=0):
        self.owner = owner
        self.__balance = balance  
    @property
    def balance(self):
        return self.__balance

    @balance.setter
    def balance(self, value):
        if value < 0:
            raise ValueError("Balance cannot be negative.")
        self.__balance = value

    def deposit(self, amount):
        if amount <= 0:
            print("Deposit amount must be positive.")
            return
        self.__balance += amount
        print(f"Deposited {amount}. New balance: {self.__balance}")

    def withdraw(self, amount):
        if amount <= 0:
            print("Withdrawal amount must be positive.")
        elif amount > self.__balance:
            print("Insufficient funds.")
        else:
            self.__balance -= amount
            print(f"Withdrew {amount}. New balance: {self.__balance}")

    def transfer(self, to_account, amount):
        if amount <= 0:
            print("Transfer amount must be positive.")
        elif amount > self.__balance:
            print("Insufficient funds for transfer.")
        else:
            self.__balance -= amount
            to_account.deposit(amount)
            print(f"Transferred {amount} from {self.owner} to {to_account.owner}.")


print("--- Exercise 7: Full BankAccount ---")
accountA = BankAccount("Hana", 5000)
accountB = BankAccount("Kebede", 1000)

accountA.deposit(1000)      
accountA.withdraw(500)      
accountA.transfer(accountB, 2000)  
print(f"{accountA.owner}'s balance: {accountA.balance}")
print(f"{accountB.owner}'s balance: {accountB.balance}")
print()

# Exercise 8: Library System

class Book:
    """A class representing a single book in the library."""

    def __init__(self, title, author, isbn, available=True):
        self.title = title
        self.author = author
        self.isbn = isbn
        self.__available = available  

    @property
    def available(self):
        return self.__available

    @available.setter
    def available(self, value):
        self.__available = value


class Library:

    def __init__(self):
        self.__books = []  

    def add_book(self, book):
        self.__books.append(book)
        print(f"Added book: {book.title}")

    def _find_book(self, isbn):
        for book in self.__books:
            if book.isbn == isbn:
                return book
        return None

    def borrow_book(self, isbn):
        book = self._find_book(isbn)
        if book is None:
            print("Book not found.")
        elif not book.available:
            print(f"'{book.title}' is already borrowed.")
        else:
            book.available = False
            print(f"You borrowed '{book.title}'.")

    def return_book(self, isbn):
        book = self._find_book(isbn)
        if book is None:
            print("Book not found.")
        elif book.available:
            print(f"'{book.title}' was not borrowed.")
        else:
            book.available = True
            print(f"You returned '{book.title}'.")


print("--- Exercise 8: Library System ---")
library = Library()
book1 = Book("Things Fall Apart", "Chinua Achebe", "ISBN001")
library.add_book(book1)
library.borrow_book("ISBN001")
library.borrow_book("ISBN001")  
library.return_book("ISBN001")
print()


# Exercise 9: Car Class with Encapsulation
class Car:

    def __init__(self, speed=0, fuel=100):
        self.__speed = speed  
        self.__fuel = fuel    

    @property
    def speed(self):
        return self.__speed

    @property
    def fuel(self):
        return self.__fuel

    def accelerate(self, amount=10):
        if self.__fuel <= 0:
            print("Cannot accelerate: out of fuel.")
            return
        self.__speed += amount
        self.__fuel = max(0, self.__fuel - 5)  # accelerating consumes fuel
        print(f"Accelerated. Speed: {self.__speed}, Fuel: {self.__fuel}")

    def brake(self, amount=10):
        self.__speed = max(0, self.__speed - amount)
        print(f"Braked. Speed: {self.__speed}")

    def refuel(self, amount):
        if amount <= 0:
            print("Refuel amount must be positive.")
            return
        self.__fuel = min(100, self.__fuel + amount)
        print(f"Refueled. Fuel: {self.__fuel}")


print("--- Car ---")
car1 = Car()
car1.accelerate(20)
car1.brake(5)
car1.refuel(10)
print(f"Final state -> Speed: {car1.speed}, Fuel: {car1.fuel}")